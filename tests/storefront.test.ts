import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import * as s from "@/db/schema";
import { listTopBrands } from "@/modules/brands/queries";
import { addToCart } from "@/modules/cart";
import { listProducts, listShowcase } from "@/modules/catalog/queries";
import { loadCategories } from "@/modules/categories/queries";
import { createOrderFromCart, findOrderId, normalizeOrderNumber, orderInputSchema } from "@/modules/orders";
import { makeCommune, makeVariant, resetDb } from "./helpers";

beforeEach(resetDb);

describe("seguimiento de pedido", () => {
  it("normaliza el número y exige número + email del mismo pedido", async () => {
    expect(["1003", "001003", "ord 1003", "ORD-001003", " ord-1003 "].map(normalizeOrderNumber)).toEqual(Array(5).fill("ORD-001003"));
    expect(normalizeOrderNumber("abc")).toBeNull();

    const { communeId } = await makeCommune("SG", 0);
    const v = await makeVariant(5);
    const o = await createOrderFromCart(
      await addToCart(null, { variantId: v.id, quantity: 1 }),
      orderInputSchema.parse({ email: "ana@test.cl", firstName: "Ana", lastName: "P", phone: "912345678", communeId: String(communeId), street: "C", number: "1", expectedTotal: "1000" }),
    );
    const digits = o.orderNumber.replace(/\D/g, "");
    expect(await findOrderId(digits, " ANA@test.cl ")).toBe(o.id);
    expect(await findOrderId(o.orderNumber, "otra@test.cl")).toBeNull();
    expect(await findOrderId("999999", "ana@test.cl")).toBeNull();
  });
});

describe("ofertas", () => {
  it("solo productos cuya variante mostrada tiene precio anterior (la base exige que sea mayor)", async () => {
    const sale = await makeVariant(5);
    const plain = await makeVariant(5);
    await db.update(s.productVariants).set({ compareAtPrice: 1500 }).where(eq(s.productVariants.id, sale.id));
    const categoryIds = (await db.select({ id: s.categories.id }).from(s.categories)).map((c) => c.id);
    await db.update(s.products).set({ active: true });
    const r = await listProducts({ categoryIds, onSale: true });
    expect(r.items.map((p) => p.variantId)).toEqual([sale.id]);
    expect(r.items[0]).toMatchObject({ sku: sale.sku, compareAtPrice: 1500 });
    expect((await listProducts({ categoryIds })).items.map((p) => p.variantId).sort()).toEqual([sale.id, plain.id].sort());
  });
});

describe("orden destacados", () => {
  it("muestra primero los productos con foto, aunque sean más antiguos", async () => {
    const withPhoto = await makeVariant(5);
    const without = await makeVariant(5);
    await db.update(s.products).set({ active: true });
    await db.insert(s.productImages).values({ productId: withPhoto.productId, url: "/media/x.webp", alt: "Prod" });
    const categoryIds = (await db.select({ id: s.categories.id }).from(s.categories)).map((c) => c.id);
    expect((await listProducts({ categoryIds })).items.map((p) => p.variantId)).toEqual([withPhoto.id, without.id]);
  });
});

describe("navegación sin categorías ni marcas vacías", () => {
  it("el menú y la portada solo ofrecen categorías y marcas con productos publicados", async () => {
    const v = await makeVariant(5);
    const [p] = await db.select().from(s.products).where(eq(s.products.id, v.productId));
    const [vacia] = await db.insert(s.categories).values({ name: "Vacía", slug: "vacia" }).returning();
    const [conProducto] = await db.insert(s.brands).values({ name: "Con producto", slug: "con-producto" }).returning();
    await db.insert(s.brands).values({ name: "Sin producto", slug: "sin-producto" });
    await db.update(s.products).set({ active: true, brandId: conProducto!.id }).where(eq(s.products.id, p!.id));
    const { loadCategories } = await import("@/modules/categories/queries");
    const { listBrandsInUse } = await import("@/modules/brands/queries");
    const cats = await loadCategories();
    expect(cats.nav.map((c) => c.id)).toEqual([p!.categoryId]);
    expect(cats.navIds.has(vacia!.id)).toBe(false);
    expect(cats.visibleIds).toContain(vacia!.id); // sigue existiendo (página, validación)
    expect((await listBrandsInUse()).map((b) => b.name)).toEqual(["Con producto"]);
  });
});

describe("publicidad", () => {
  it("la tabaquería y sus subcategorías quedan fuera de adIds (portada, Relámpagos, vitrina y feed)", async () => {
    const [acc] = await db.insert(s.categories).values({ name: "Accesorios", slug: "accesorios-t" }).returning();
    const [tab] = await db.insert(s.categories).values({ name: "Tabaquería", slug: "tabaqueria", parentId: acc!.id }).returning();
    const [sub] = await db.insert(s.categories).values({ name: "Encendedores", slug: "encendedores-t", parentId: tab!.id }).returning();
    const { visibleIds, adIds } = await loadCategories();
    expect(visibleIds).toEqual(expect.arrayContaining([acc!.id, tab!.id, sub!.id]));
    expect(adIds).toContain(acc!.id);
    expect(adIds).not.toContain(tab!.id);
    expect(adIds).not.toContain(sub!.id);
  });

  it("portada: las estrellas se buscan por SKU y ni ellas ni las marcas de la tabaquería se publicitan", async () => {
    const tabaco = await makeVariant(5);
    const hogar = await makeVariant(5, "7800000000001");
    const [tab] = await db.insert(s.categories).values({ name: "Tabaquería", slug: "tabaqueria" }).returning();
    const [encendedor] = await db.insert(s.brands).values({ name: "Encendedor", slug: "encendedor-t" }).returning();
    const [limpio] = await db.insert(s.brands).values({ name: "Limpio", slug: "limpio-t" }).returning();
    await db.update(s.products).set({ active: true, categoryId: tab!.id, brandId: encendedor!.id }).where(eq(s.products.id, tabaco.productId));
    await db.update(s.products).set({ active: true, brandId: limpio!.id }).where(eq(s.products.id, hogar.productId));
    const { adIds } = await loadCategories();
    expect((await listTopBrands(adIds, 10)).map((b) => b.name)).toEqual(["Limpio"]);
    const stars = await listProducts({ categoryIds: adIds, skus: ["7800000000001", tabaco.sku] });
    expect(stars.items.map((p) => p.sku)).toEqual(["7800000000001"]);
  });

  it("la vitrina pone primero las ofertas con foto y stock, y solo se titula Relámpagos si todas lo son", async () => {
    const offer = await makeVariant(5);
    const plain = await makeVariant(5);
    await makeVariant(5); // sin foto: no entra
    const noStock = await makeVariant(0);
    await db.update(s.products).set({ active: true });
    await db.update(s.productVariants).set({ compareAtPrice: 1500 }).where(eq(s.productVariants.id, offer.id));
    for (const v of [offer, plain, noStock]) await db.insert(s.productImages).values({ productId: v.productId, url: "/media/x.webp", alt: "Prod" });
    const ids = (await db.select({ id: s.categories.id }).from(s.categories)).map((c) => c.id);
    const mixed = await listShowcase(ids);
    expect(mixed.items.map((p) => p.variantId)).toEqual([offer.id, plain.id]);
    expect(mixed.offers).toBe(false);
    expect(await listShowcase(ids, 1)).toMatchObject({ offers: true });
  });
});
