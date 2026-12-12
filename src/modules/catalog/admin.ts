/**
 * Administración del catálogo: productos, variantes e imágenes.
 * Toda escritura va en una transacción con su registro de auditoría; el stock solo cambia vía applyMovement.
 */
import { and, asc, eq, inArray, isNotNull, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db, type Transaction } from "@/db";
import * as s from "@/db/schema";
import { field, UserError } from "@/lib/form";
import { slugify } from "@/lib/slug";
import { deleteImageFile, saveImage } from "@/lib/storage";
import { audit } from "@/modules/audit";
import { applyMovement } from "@/modules/inventory";
import { rememberSlug } from "./redirects";

// ───────────── Esquemas ─────────────

export const productSchema = z
  .object({
    name: field.text(200),
    slug: field.optText(200),
    shortDescription: field.optText(300),
    description: field.optText(10_000),
    brandId: field.optUuid(),
    // Sin categoría = borrador sin clasificar (p. ej. recién importado); no se puede publicar así.
    categoryId: field.optUuid(),
    active: field.bool(),
    featured: field.bool(),
    metaTitle: field.optText(70),
    metaDescription: field.optText(170),
  })
  .refine((p) => !p.active || p.categoryId, { path: ["categoryId"], message: "Para publicarlo elige una categoría" });
export type ProductInput = z.infer<typeof productSchema>;

/**
 * SKU comercial: texto exacto. Solo se normaliza Unicode (NFC) y se recortan espacios exteriores; se conservan
 * ceros iniciales, espacios internos, letras y signos ("000789" ≠ "00000789"). Nunca pasa por Number.
 */
export const skuSchema = z
  .string({ error: "Obligatorio" })
  .transform((v) => v.normalize("NFC").trim())
  .pipe(
    z
      .string()
      .min(1, "Obligatorio")
      .max(64, "Máximo 64 caracteres")
      .regex(/^[^\p{Cc}]+$/u, "Sin saltos de línea ni caracteres de control"),
  );

export const variantSchema = z
  .object({
    sku: skuSchema,
    barcode: z
      .string()
      .trim()
      .regex(/^(\d{8}|\d{12,14})?$/, "EAN-8, UPC-12, EAN-13 o GTIN-14 (solo dígitos)")
      .transform((v) => v || null),
    name: field.text(100),
    price: field.int(0),
    compareAtPrice: field.optInt(1),
    costPrice: field.optInt(0),
    netContent: z
      .string()
      .trim()
      .regex(/^(\d{1,9}([.,]\d{1,3})?)?$/, "Número con hasta 3 decimales")
      .refine((v) => !v || Number(v.replace(",", ".")) > 0, "Debe ser mayor que 0")
      .transform((v) => (v ? v.replace(",", ".") : null)),
    contentUnit: z.enum(s.contentUnit.enumValues),
    unitsPerPack: field.int(1, 10_000),
    minimumStock: field.int(0, 1_000_000),
    sortOrder: field.int(0, 10_000),
    active: field.bool(),
  })
  .refine((v) => v.compareAtPrice == null || v.compareAtPrice > v.price, {
    path: ["compareAtPrice"],
    message: "El precio anterior debe ser mayor que el precio actual",
  });
export type VariantInput = z.infer<typeof variantSchema>;

/** Solo al crear una variante: el stock posterior se cambia con movimientos de inventario. */
export const initialStockSchema = z.object({ initialStock: field.int(0, 1_000_000) });

const productValues = (d: ProductInput) => ({ ...d, slug: slugify(d.slug ?? d.name) || slugify(d.name) });

// ───────────── Lectura ─────────────

export const ADMIN_PAGE_SIZE = 50;

export const ADMIN_SORTS = { recientes: "Modificados recientemente", nombre: "Nombre A–Z", precio_asc: "Menor precio", precio_desc: "Mayor precio" } as const;

export type AdminProductFilters = {
  q?: string;
  /** Una categoría (con subcategorías) o "ninguna" = borradores sin clasificar. */
  categoryId?: string | "ninguna";
  brandId?: string;
  status?: "activos" | "inactivos";
  stock?: "agotado" | "bajo";
  sort?: keyof typeof ADMIN_SORTS;
  page?: number;
};

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  featured: boolean;
  brand: string | null;
  category: string | null;
  /** SKU de la variante por defecto. */
  sku: string | null;
  imageUrl: string | null;
  variants: number;
  minPrice: number | null;
  maxPrice: number | null;
  available: number;
  outOfStock: number;
  low: number;
  total: number;
};

/** Listado del panel: incluye inactivos; filtros por texto, SKU/código, categoría (con subcategorías), marca, estado y stock. */
export async function listAdminProducts(f: AdminProductFilters) {
  const page = f.page ?? 1;
  const where = [sql`true`];
  if (f.q) {
    const like = `%${f.q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(sql`(f_unaccent(lower(p.name)) LIKE f_unaccent(lower(${like}))
      OR EXISTS (SELECT 1 FROM product_variants sv WHERE sv.product_id = p.id AND (sv.sku ILIKE ${like} OR sv.barcode = ${f.q})))`);
  }
  if (f.categoryId === "ninguna") where.push(sql`p.category_id IS NULL`);
  else if (f.categoryId)
    where.push(sql`p.category_id IN (WITH RECURSIVE t AS (SELECT id FROM categories WHERE id = ${f.categoryId}
      UNION ALL SELECT c.id FROM categories c JOIN t ON c.parent_id = t.id) SELECT id FROM t)`);
  if (f.brandId) where.push(sql`p.brand_id = ${f.brandId}`);
  if (f.status) where.push(f.status === "activos" ? sql`p.active` : sql`NOT p.active`);
  if (f.stock) where.push(f.stock === "agotado" ? sql`v.out_of_stock > 0` : sql`v.low > 0`);
  const order = {
    recientes: sql`p.updated_at DESC`,
    nombre: sql`f_unaccent(lower(p.name)) ASC`,
    precio_asc: sql`v.min_price ASC NULLS LAST`,
    precio_desc: sql`v.max_price DESC NULLS LAST`,
  }[f.sort ?? "recientes"];

  const res = await db.execute<Record<string, unknown>>(sql`
    SELECT p.id, p.name, p.slug, p.active, p.featured, b.name AS brand, c.name AS category,
      (SELECT i.url FROM product_images i WHERE i.product_id = p.id ORDER BY i.sort_order LIMIT 1) AS image_url,
      v.sku, v.variants, v.min_price, v.max_price, v.available, v.out_of_stock, v.low, count(*) OVER ()::int AS total
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN brands b ON b.id = p.brand_id
    CROSS JOIN LATERAL (
      SELECT (array_agg(x.sku ORDER BY x.is_default DESC, x.sort_order))[1] AS sku,
        count(*)::int AS variants, min(x.price) AS min_price, max(x.price) AS max_price,
        coalesce(sum(x.stock_on_hand - x.stock_reserved) FILTER (WHERE x.active), 0)::int AS available,
        count(*) FILTER (WHERE x.active AND x.stock_on_hand - x.stock_reserved <= 0)::int AS out_of_stock,
        count(*) FILTER (WHERE x.active AND x.stock_on_hand - x.stock_reserved > 0
                         AND x.stock_on_hand - x.stock_reserved <= x.minimum_stock)::int AS low
      FROM product_variants x WHERE x.product_id = p.id
    ) v
    WHERE ${sql.join(where, sql` AND `)}
    ORDER BY ${order}, p.id
    LIMIT ${ADMIN_PAGE_SIZE} OFFSET ${(page - 1) * ADMIN_PAGE_SIZE}`);

  const items: AdminProductRow[] = res.rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    slug: r.slug as string,
    active: r.active as boolean,
    featured: r.featured as boolean,
    brand: r.brand as string | null,
    category: r.category as string | null,
    sku: r.sku as string | null,
    imageUrl: r.image_url as string | null,
    variants: r.variants as number,
    minPrice: r.min_price as number | null,
    maxPrice: r.max_price as number | null,
    available: r.available as number,
    outOfStock: r.out_of_stock as number,
    low: r.low as number,
    total: r.total as number,
  }));
  return { items, total: items[0]?.total ?? 0, page };
}

export const PRODUCTS_EXPORT_HEAD = [
  "SKU", "Código de barras", "Producto", "Formato", "Marca", "Categoría", "Precio", "Precio anterior", "Stock en bodega", "Reservado",
  "Disponible", "Stock mínimo", "Producto publicado", "Formato a la venta", "Fotos", "Enlace",
];

/** Una fila por variante (SKU), para revisar la carga del catálogo o contar stock en una planilla. */
export async function variantsForExport(baseUrl: string) {
  const rows = await db.execute<{
    sku: string; barcode: string | null; product: string; variant: string; brand: string | null; category: string | null; price: number;
    compare: number | null; on_hand: number; reserved: number; minimum: number; published: boolean; selling: boolean; photos: number; slug: string;
  }>(sql`
    SELECT v.sku, v.barcode, p.name AS product, v.name AS variant, b.name AS brand, c.name AS category, v.price, v.compare_at_price AS compare,
      v.stock_on_hand AS on_hand, v.stock_reserved AS reserved, v.minimum_stock AS minimum, p.active AS published, v.active AS selling,
      (SELECT count(*)::int FROM product_images i WHERE i.product_id = p.id) AS photos, p.slug
    FROM product_variants v JOIN products p ON p.id = v.product_id
    LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.name, v.sort_order, v.sku`);
  return rows.rows.map((r) => [
    r.sku, r.barcode, r.product, r.variant, r.brand, r.category, r.price, r.compare, r.on_hand, r.reserved, r.on_hand - r.reserved, r.minimum,
    r.published ? "Sí" : "No", r.selling ? "Sí" : "No", r.photos, `${baseUrl}/producto/${r.slug}`,
  ]);
}

export async function getAdminProduct(id: string) {
  const [product] = await db.select().from(s.products).where(eq(s.products.id, id));
  if (!product) return null;
  const [variants, images] = await Promise.all([
    db.select().from(s.productVariants).where(eq(s.productVariants.productId, id)).orderBy(asc(s.productVariants.sortOrder), asc(s.productVariants.price)),
    db.select().from(s.productImages).where(eq(s.productImages.productId, id)).orderBy(asc(s.productImages.sortOrder), asc(s.productImages.createdAt)),
  ]);
  // Con movimientos de stock o ventas no se puede eliminar (se perdería el historial): la ficha ofrece ocultarlo.
  const locked = await db.execute<{ x: boolean }>(sql`
    SELECT EXISTS (SELECT 1 FROM inventory_movements m JOIN product_variants v ON v.id = m.variant_id WHERE v.product_id = ${id})
        OR EXISTS (SELECT 1 FROM order_items o JOIN product_variants v ON v.id = o.variant_id WHERE v.product_id = ${id}) AS x`);
  return { product, variants, images, locked: locked.rows[0]!.x };
}

export async function getVariant(id: string) {
  const [v] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, id));
  return v ?? null;
}

/** Números para el inicio del panel. Las alertas de stock son de lo publicado: un borrador sin stock no es una urgencia. */
export async function dashboardStats() {
  const [counts, low] = await Promise.all([
    db.execute<Record<string, number>>(sql`SELECT
      (SELECT count(*) FROM products WHERE active)::int AS active_products,
      (SELECT count(*) FROM products WHERE NOT active)::int AS inactive_products,
      (SELECT count(*) FROM product_variants v JOIN products p ON p.id = v.product_id
         WHERE v.active AND p.active AND v.stock_on_hand - v.stock_reserved <= 0)::int AS out_of_stock,
      (SELECT count(*) FROM product_variants v JOIN products p ON p.id = v.product_id
         WHERE v.active AND p.active AND v.stock_on_hand - v.stock_reserved > 0
         AND v.stock_on_hand - v.stock_reserved <= v.minimum_stock)::int AS low_stock,
      (SELECT count(*) FROM products p WHERE NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id))::int AS without_images`),
    db
      .select({
        productId: s.products.id,
        product: s.products.name,
        variantId: s.productVariants.id,
        variant: s.productVariants.name,
        sku: s.productVariants.sku,
        available: sql<number>`${s.productVariants.stockOnHand} - ${s.productVariants.stockReserved}`,
        minimum: s.productVariants.minimumStock,
      })
      .from(s.productVariants)
      .innerJoin(s.products, eq(s.products.id, s.productVariants.productId))
      .where(
        and(
          eq(s.productVariants.active, true),
          eq(s.products.active, true),
          sql`${s.productVariants.stockOnHand} - ${s.productVariants.stockReserved} <= ${s.productVariants.minimumStock}`,
        ),
      )
      .orderBy(sql`${s.productVariants.stockOnHand} - ${s.productVariants.stockReserved}`, asc(s.products.name))
      .limit(15),
  ]);
  const c = counts.rows[0]!;
  return {
    activeProducts: c.active_products!,
    inactiveProducts: c.inactive_products!,
    outOfStock: c.out_of_stock!,
    lowStock: c.low_stock!,
    withoutImages: c.without_images!,
    lowList: low,
  };
}

// ───────────── Productos ─────────────

type NewProduct = { product: ProductInput; attributes: s.Attributes; variant: VariantInput; variantAttributes: s.Attributes; initialStock: number };

/**
 * Producto + variante por defecto (+ stock inicial como movimiento) dentro de una transacción ya abierta.
 * La usan el formulario y la importación; cada una audita a su manera.
 */
export async function insertProduct(tx: Transaction, userId: string, input: NewProduct, stockReason = "Stock inicial al crear") {
  const [product] = await tx
    .insert(s.products)
    .values({ ...productValues(input.product), attributes: input.attributes })
    .returning();
  const [variant] = await tx
    .insert(s.productVariants)
    .values({ ...input.variant, attributes: input.variantAttributes, productId: product!.id, isDefault: true })
    .returning();
  if (input.initialStock > 0)
    await applyMovement(tx, { variantId: variant!.id, type: "INITIAL_STOCK", quantity: input.initialStock, reason: stockReason, userId });
  return { product: product!, variant: variant! };
}

/** Todo producto nace con su variante por defecto (un producto sin variantes no se puede vender). */
export async function createProduct(userId: string, input: NewProduct) {
  return db.transaction(async (tx) => {
    const { product, variant } = await insertProduct(tx, userId, input);
    await audit(tx, { userId, action: "product.create", entityType: "product", entityId: product.id, after: { ...product, variants: [variant] } });
    return product;
  });
}

export async function updateProduct(userId: string, id: string, data: ProductInput, attributes: s.Attributes) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(s.products).where(eq(s.products.id, id)).for("update");
    if (!before) throw new UserError("El producto no existe.");
    const [row] = await tx
      .update(s.products)
      .set({ ...productValues(data), attributes })
      .where(eq(s.products.id, id))
      .returning();
    await rememberSlug(tx, "product", id, before.slug, row!.slug);
    await audit(tx, { userId, action: "product.update", entityType: "product", entityId: id, before, after: row });
    return row!;
  });
}

// ───────────── Acciones masivas (lista de productos) ─────────────

export const BULK_ACTIONS = {
  publicar: "Publicar (visible en la tienda)",
  ocultar: "Ocultar (borrador)",
  categoria: "Asignar categoría",
  marca: "Asignar marca",
  destacar: "Marcar como destacado",
  "no-destacar": "Quitar destacado",
} as const;
export type BulkAction = keyof typeof BULK_ACTIONS;

export const bulkSchema = z
  .object({
    ids: z.array(z.uuid()).min(1, "Marca al menos un producto.").max(500, "Máximo 500 productos por vez."),
    action: z.enum(Object.keys(BULK_ACTIONS) as [BulkAction, ...BulkAction[]], "Elige qué hacer"),
    categoryId: field.optUuid(),
    brandId: field.optUuid(),
  })
  .refine((d) => d.action !== "categoria" || d.categoryId, { path: ["categoryId"], message: "Elige la categoría" })
  .refine((d) => d.action !== "marca" || d.brandId, { path: ["brandId"], message: "Elige la marca" });

/**
 * Cambia varios productos a la vez, en una transacción, con un registro de auditoría por producto (antes/después).
 * Publicar respeta la regla de la base (publicado ⇒ con categoría): los que no tienen categoría se saltan y se informan.
 */
export async function bulkUpdateProducts(userId: string, input: z.infer<typeof bulkSchema>) {
  return db.transaction(async (tx) => {
    const { ids, action } = input;
    if (action === "categoria" && !(await tx.$count(s.categories, eq(s.categories.id, input.categoryId!)))) throw new UserError("La categoría no existe.");
    if (action === "marca" && !(await tx.$count(s.brands, eq(s.brands.id, input.brandId!)))) throw new UserError("La marca no existe.");
    const set = {
      publicar: { active: true },
      ocultar: { active: false },
      categoria: { categoryId: input.categoryId },
      marca: { brandId: input.brandId },
      destacar: { featured: true },
      "no-destacar": { featured: false },
    }[action];
    const target = action === "publicar" ? and(inArray(s.products.id, ids), isNotNull(s.products.categoryId)) : inArray(s.products.id, ids);
    const before = await tx.select().from(s.products).where(target).orderBy(asc(s.products.id)).for("update");
    const after = before.length ? await tx.update(s.products).set({ ...set, updatedAt: new Date() }).where(target).returning() : [];
    const pick = (p: (typeof before)[number]) => ({ active: p.active, featured: p.featured, categoryId: p.categoryId, brandId: p.brandId });
    for (const b of before) {
      const a = after.find((x) => x.id === b.id)!;
      await audit(tx, { userId, action: "product.bulk", entityType: "product", entityId: b.id, before: pick(b), after: { ...pick(a), accion: action } });
    }
    return { updated: after.length, skipped: ids.length - after.length };
  });
}

/** Solo si nunca tuvo stock ni ventas (FK 23503 en otro caso): con historial se desactiva. */
export async function deleteProduct(userId: string, id: string) {
  const images = await db.transaction(async (tx) => {
    const imgs = await tx.select().from(s.productImages).where(eq(s.productImages.productId, id));
    const [before] = await tx.delete(s.products).where(eq(s.products.id, id)).returning();
    if (before) await audit(tx, { userId, action: "product.delete", entityType: "product", entityId: id, before });
    return imgs;
  });
  // Archivos al final: si la transacción falla, las imágenes siguen existiendo.
  await Promise.all(images.map((i) => deleteImageFile(i.url)));
}

/**
 * Copia un producto como BORRADOR (oculto) con su variante por defecto: mismo texto, marca, categoría y precio;
 * sin stock, sin oferta, sin fotos (un archivo compartido se borraría al eliminar la foto de uno) y SKU «-COPIA».
 */
export async function duplicateProduct(userId: string, id: string) {
  return db.transaction(async (tx) => {
    const [p] = await tx.select().from(s.products).where(eq(s.products.id, id));
    if (!p) throw new UserError("El producto no existe.");
    const [v] = await tx.select().from(s.productVariants).where(eq(s.productVariants.productId, id)).orderBy(sql`${s.productVariants.isDefault} DESC`, asc(s.productVariants.sortOrder)).limit(1);
    const free = async (base: string, taken: (x: string) => Promise<unknown>) => {
      for (let n = 1; ; n++) if (!(await taken(n === 1 ? base : `${base}-${n}`))) return n === 1 ? base : `${base}-${n}`;
    };
    const slug = await free(`${p.slug}-copia`, async (x) => (await tx.select({ id: s.products.id }).from(s.products).where(eq(s.products.slug, x)))[0]);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = p;
    const [copy] = await tx.insert(s.products).values({ ...rest, slug, name: `${p.name} (copia)`, active: false, featured: false }).returning();
    if (v) {
      const sku = await free(`${v.sku}-COPIA`, async (x) => (await tx.select({ id: s.productVariants.id }).from(s.productVariants).where(eq(s.productVariants.sku, x)))[0]);
      const { id: _vid, createdAt: _vc, updatedAt: _vu, ...vr } = v;
      await tx.insert(s.productVariants).values({
        ...vr, productId: copy!.id, sku, barcode: null, stockOnHand: 0, stockReserved: 0, compareAtPrice: null, saleEndsAt: null, isDefault: true,
      });
    }
    await audit(tx, { userId, action: "product.duplicate", entityType: "product", entityId: copy!.id, before: { from: id }, after: copy });
    return copy!;
  });
}

// ───────────── Variantes ─────────────

export async function createVariant(userId: string, productId: string, data: VariantInput, attributes: s.Attributes, initialStock: number) {
  return db.transaction(async (tx) => {
    const [product] = await tx.select({ id: s.products.id }).from(s.products).where(eq(s.products.id, productId)).for("update");
    if (!product) throw new UserError("El producto no existe.");
    const [hasDefault] = await tx
      .select({ id: s.productVariants.id })
      .from(s.productVariants)
      .where(and(eq(s.productVariants.productId, productId), eq(s.productVariants.isDefault, true)));
    const [row] = await tx
      .insert(s.productVariants)
      .values({ ...data, attributes, productId, isDefault: !hasDefault })
      .returning();
    if (initialStock > 0)
      await applyMovement(tx, { variantId: row!.id, type: "INITIAL_STOCK", quantity: initialStock, reason: "Stock inicial al crear", userId });
    await audit(tx, { userId, action: "variant.create", entityType: "variant", entityId: row!.id, after: { ...row, initialStock } });
    return row!;
  });
}

export async function updateVariant(userId: string, id: string, data: VariantInput, attributes: s.Attributes) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(s.productVariants).where(eq(s.productVariants.id, id)).for("update");
    if (!before) throw new UserError("La variante no existe.");
    // Sin precio anterior no hay Relámpago: su término se borra con él (CHECK variants_sale_end_needs_offer).
    const set = { ...data, attributes, ...(data.compareAtPrice == null ? { saleEndsAt: null } : {}) };
    const [row] = await tx.update(s.productVariants).set(set).where(eq(s.productVariants.id, id)).returning();
    await audit(tx, { userId, action: "variant.update", entityType: "variant", entityId: id, before, after: row });
    return row!;
  });
}

export async function setDefaultVariant(userId: string, id: string) {
  await db.transaction(async (tx) => {
    const [v] = await tx.select().from(s.productVariants).where(eq(s.productVariants.id, id)).for("update");
    if (!v) throw new UserError("La variante no existe.");
    // Primero se quita la marca a las demás: el índice único admite una sola por producto.
    await tx
      .update(s.productVariants)
      .set({ isDefault: false })
      .where(and(eq(s.productVariants.productId, v.productId), ne(s.productVariants.id, id)));
    await tx.update(s.productVariants).set({ isDefault: true }).where(eq(s.productVariants.id, id));
    await audit(tx, { userId, action: "variant.set_default", entityType: "variant", entityId: id, before: { isDefault: v.isDefault }, after: { isDefault: true } });
  });
}

/** No se borra la variante por defecto; con movimientos o ventas falla por FK (23503) y se desactiva. */
export async function deleteVariant(userId: string, id: string) {
  await db.transaction(async (tx) => {
    const [v] = await tx.select().from(s.productVariants).where(eq(s.productVariants.id, id)).for("update");
    if (!v) return;
    if (v.isDefault) throw new UserError("Es la variante por defecto: marca otra como principal antes de eliminarla.");
    await tx.delete(s.productVariants).where(eq(s.productVariants.id, id));
    await audit(tx, { userId, action: "variant.delete", entityType: "variant", entityId: id, before: v });
  });
}

// ───────────── Imágenes ─────────────

export const imageSchema = z.object({
  alt: field.optText(200).transform((v) => v ?? ""),
  variantId: field.optUuid(),
  sortOrder: field.int(0, 10_000),
});

export async function addImages(userId: string, productId: string, files: File[], alt: string) {
  if (!files.length) throw new UserError("Elige al menos una imagen.");
  if (files.length > 10) throw new UserError("Máximo 10 imágenes por vez.");
  const urls: string[] = [];
  try {
    for (const file of files) urls.push(await saveImage(file));
    return await db.transaction(async (tx) => {
      const [max] = await tx
        .select({ n: sql<number>`coalesce(max(${s.productImages.sortOrder}), -1)` })
        .from(s.productImages)
        .where(eq(s.productImages.productId, productId));
      const rows = await tx
        .insert(s.productImages)
        .values(urls.map((url, i) => ({ productId, url, alt, sortOrder: Number(max!.n) + 1 + i })))
        .returning();
      await audit(tx, { userId, action: "image.add", entityType: "product", entityId: productId, after: { images: urls } });
      return rows;
    });
  } catch (e) {
    // Si algo falla, no dejar archivos huérfanos.
    await Promise.all(urls.map(deleteImageFile));
    throw e;
  }
}

export async function updateImage(userId: string, id: string, data: z.infer<typeof imageSchema>) {
  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(s.productImages).where(eq(s.productImages.id, id)).for("update");
    if (!before) throw new UserError("La imagen no existe.");
    if (data.variantId) {
      const [v] = await tx
        .select({ id: s.productVariants.id })
        .from(s.productVariants)
        .where(and(eq(s.productVariants.id, data.variantId), eq(s.productVariants.productId, before.productId)));
      if (!v) throw new UserError("La variante no pertenece a este producto.", "variantId");
    }
    const [row] = await tx.update(s.productImages).set(data).where(eq(s.productImages.id, id)).returning();
    await audit(tx, { userId, action: "image.update", entityType: "product", entityId: before.productId, before, after: row });
  });
}

/** La imagen pasa a ser la principal (primera); las demás conservan su orden relativo. */
export async function makeImagePrimary(userId: string, id: string) {
  await db.transaction(async (tx) => {
    const [img] = await tx.select().from(s.productImages).where(eq(s.productImages.id, id)).for("update");
    if (!img) throw new UserError("La imagen no existe.");
    const all = await tx
      .select({ id: s.productImages.id, sortOrder: s.productImages.sortOrder })
      .from(s.productImages)
      .where(eq(s.productImages.productId, img.productId))
      .orderBy(asc(s.productImages.sortOrder), asc(s.productImages.createdAt));
    const order = [img.id, ...all.map((i) => i.id).filter((x) => x !== img.id)];
    for (const [i, imageId] of order.entries()) await tx.update(s.productImages).set({ sortOrder: i }).where(eq(s.productImages.id, imageId));
    await audit(tx, { userId, action: "image.update", entityType: "product", entityId: img.productId, before: { principal: all[0]?.id }, after: { principal: img.id } });
  });
}

export async function deleteImage(userId: string, id: string) {
  const removed = await db.transaction(async (tx) => {
    const [before] = await tx.delete(s.productImages).where(eq(s.productImages.id, id)).returning();
    if (before) await audit(tx, { userId, action: "image.delete", entityType: "product", entityId: before.productId, before });
    return before;
  });
  if (removed) await deleteImageFile(removed.url);
}
