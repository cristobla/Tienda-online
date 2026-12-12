/**
 * Relámpagos: ofertas con precio anterior REAL y, si se quiere, fecha de término (cuenta regresiva en la tienda).
 * Iniciar guarda el precio vigente como «antes»; terminar (a mano o al vencer) lo devuelve. Todo auditado.
 */
import { and, asc, eq, isNotNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { field, UserError } from "@/lib/form";
import { audit } from "@/modules/audit";

/** Duraciones que ofrece el panel, en horas; 0 = sin término (se termina a mano). */
export const FLASH_HOURS = [24, 48, 72, 168, 0] as const;

export const flashSchema = z.object({
  sku: z.string().trim().min(1, "Escribe el SKU o código de barras"),
  price: field.int(1),
  hours: z.coerce.number().int().refine((h) => (FLASH_HOURS as readonly number[]).includes(h), "Elige una duración"),
});
export type FlashInput = z.infer<typeof flashSchema>;

export async function startFlashSale(userId: string, input: FlashInput) {
  return db.transaction(async (tx) => {
    const [v] = await tx
      .select()
      .from(s.productVariants)
      .where(sql`lower(${s.productVariants.sku}) = lower(${input.sku}) OR ${s.productVariants.barcode} = ${input.sku}`)
      .for("update");
    if (!v) throw new UserError("No hay un producto con ese SKU o código de barras.", "sku");
    const [p] = await tx.select({ active: s.products.active }).from(s.products).where(eq(s.products.id, v.productId));
    if (!p?.active || !v.active) throw new UserError("Ese producto no está publicado: publícalo antes de ponerlo en Relámpago.", "sku");
    // Si ya estaba en oferta, el «antes» sigue siendo el precio normal real, no el de la oferta anterior.
    const normal = v.compareAtPrice ?? v.price;
    if (input.price >= normal) throw new UserError(`Debe ser menor que el precio normal (${normal.toLocaleString("es-CL")}).`, "price");
    const [row] = await tx
      .update(s.productVariants)
      .set({
        price: input.price,
        compareAtPrice: normal,
        saleEndsAt: input.hours ? sql`now() + make_interval(hours => ${input.hours})` : null,
      })
      .where(eq(s.productVariants.id, v.id))
      .returning();
    await audit(tx, { userId, action: "variant.flash_start", entityType: "variant", entityId: v.id, before: v, after: row });
    return row!;
  });
}

/** Devuelve el precio normal. `userId` null = la tarea periódica (venció). */
async function endSale(userId: string | null, variantId: string, onlyIfExpired: boolean) {
  return db.transaction(async (tx) => {
    const [v] = await tx.select().from(s.productVariants).where(eq(s.productVariants.id, variantId)).for("update");
    if (!v?.compareAtPrice) {
      if (onlyIfExpired) return false;
      throw new UserError("Ese producto ya no está en Relámpago.");
    }
    // Releído bajo bloqueo: si alguien la extendió mientras tanto, no se toca.
    if (onlyIfExpired && !(v.saleEndsAt && v.saleEndsAt.getTime() <= Date.now())) return false;
    const [row] = await tx
      .update(s.productVariants)
      .set({ price: v.compareAtPrice, compareAtPrice: null, saleEndsAt: null })
      .where(eq(s.productVariants.id, v.id))
      .returning();
    await audit(tx, { userId, action: userId ? "variant.flash_end" : "variant.flash_expire", entityType: "variant", entityId: v.id, before: v, after: row });
    return true;
  });
}

export const endFlashSale = (userId: string, variantId: string) => endSale(userId, variantId, false);

/** Tarea periódica: termina los Relámpagos vencidos. Idempotente. */
export async function endExpiredSales() {
  const due = await db
    .select({ id: s.productVariants.id })
    .from(s.productVariants)
    .where(sql`${s.productVariants.saleEndsAt} <= now()`);
  let ended = 0;
  for (const d of due) if (await endSale(null, d.id, true)) ended++;
  return ended;
}

/** Relámpagos vigentes para el panel, los que terminan antes primero. */
export async function listFlashSales() {
  return db
    .select({
      variantId: s.productVariants.id,
      productId: s.products.id,
      product: s.products.name,
      slug: s.products.slug,
      active: s.products.active,
      variant: s.productVariants.name,
      sku: s.productVariants.sku,
      price: s.productVariants.price,
      compareAtPrice: s.productVariants.compareAtPrice,
      saleEndsAt: s.productVariants.saleEndsAt,
      stock: sql<number>`${s.productVariants.stockOnHand} - ${s.productVariants.stockReserved}`,
      hasImage: sql<boolean>`EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = ${s.products.id})`,
    })
    .from(s.productVariants)
    .innerJoin(s.products, eq(s.products.id, s.productVariants.productId))
    .where(and(isNotNull(s.productVariants.compareAtPrice)))
    .orderBy(sql`${s.productVariants.saleEndsAt} ASC NULLS LAST`, asc(s.products.name));
}
