import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import * as s from "@/db/schema";
import { duplicateProduct, getAdminProduct } from "@/modules/catalog/admin";
import { endExpiredSales, endFlashSale, flashSchema, listFlashSales, startFlashSale } from "@/modules/catalog/flash";
import { listProducts } from "@/modules/catalog/queries";
import { makeVariant, resetDb } from "./helpers";

let adminId: string;
beforeEach(async () => {
  await resetDb();
  const [u] = await db.insert(s.users).values({ email: "admin@test.cl", passwordHash: "x", role: "ADMIN" }).returning();
  adminId = u!.id;
});

const variant = async (id: string) => (await db.select().from(s.productVariants).where(eq(s.productVariants.id, id)))[0]!;
const publish = (productId: string) => db.update(s.products).set({ active: true }).where(eq(s.products.id, productId));

describe("Relámpagos con término", () => {
  it("valida la duración: solo las que ofrece el panel", () => {
    expect(flashSchema.safeParse({ sku: "X", price: "900", hours: "24" }).success).toBe(true);
    expect(flashSchema.safeParse({ sku: "X", price: "900", hours: "5" }).success).toBe(false);
  });

  it("iniciar guarda el precio normal real como «antes» y la tienda ve el término", async () => {
    const v = await makeVariant(5, "REL-1");
    await publish(v.productId);
    await startFlashSale(adminId, { sku: "rel-1", price: 800, hours: 24 });
    const after = await variant(v.id);
    expect([after.price, after.compareAtPrice]).toEqual([800, 1000]);
    const h = (after.saleEndsAt!.getTime() - Date.now()) / 3_600_000;
    expect(h).toBeGreaterThan(23.9);
    expect(h).toBeLessThanOrEqual(24.01);
    const [prod] = await db.select().from(s.products).where(eq(s.products.id, v.productId));
    const { items } = await listProducts({ categoryIds: [prod!.categoryId!], onSale: true });
    expect(items.map((p) => p.saleEndsAt?.getTime())).toEqual([after.saleEndsAt!.getTime()]);
    // Relanzar una oferta no convierte el precio rebajado en «antes».
    await startFlashSale(adminId, { sku: "REL-1", price: 700, hours: 0 });
    expect(await variant(v.id)).toMatchObject({ price: 700, compareAtPrice: 1000, saleEndsAt: null });
  });

  it("rechaza precio no rebajado, SKU inexistente y productos no publicados", async () => {
    const v = await makeVariant(5, "REL-2");
    await db.update(s.products).set({ active: false }).where(eq(s.products.id, v.productId));
    await expect(startFlashSale(adminId, { sku: "REL-2", price: 800, hours: 24 })).rejects.toThrow(/no está publicado/);
    await publish(v.productId);
    await expect(startFlashSale(adminId, { sku: "REL-2", price: 1000, hours: 24 })).rejects.toThrow(/menor que el precio normal/);
    await expect(startFlashSale(adminId, { sku: "NO-EXISTE", price: 1, hours: 24 })).rejects.toThrow(/No hay un producto/);
  });

  it("terminar a mano y al vencer devuelve el precio normal, auditado", async () => {
    const a = await makeVariant(5, "REL-3");
    const b = await makeVariant(5, "REL-4");
    await publish(a.productId);
    await publish(b.productId);
    await startFlashSale(adminId, { sku: "REL-3", price: 900, hours: 24 });
    await startFlashSale(adminId, { sku: "REL-4", price: 900, hours: 24 });
    expect((await listFlashSales()).length).toBe(2);

    await endFlashSale(adminId, a.id);
    expect(await variant(a.id)).toMatchObject({ price: 1000, compareAtPrice: null, saleEndsAt: null });

    expect(await endExpiredSales()).toBe(0); // b aún vigente
    await db.update(s.productVariants).set({ saleEndsAt: sql`now() - interval '1 minute'` }).where(eq(s.productVariants.id, b.id));
    expect(await endExpiredSales()).toBe(1);
    expect(await variant(b.id)).toMatchObject({ price: 1000, compareAtPrice: null, saleEndsAt: null });
    expect(await endExpiredSales()).toBe(0); // idempotente

    const log = await db.select({ a: s.auditLogs.action, u: s.auditLogs.userId }).from(s.auditLogs).where(eq(s.auditLogs.entityId, b.id));
    expect(log).toContainEqual({ a: "variant.flash_expire", u: null });
  });

  it("la base no admite un término sin precio anterior", async () => {
    const v = await makeVariant(1);
    await expect(db.update(s.productVariants).set({ saleEndsAt: new Date() }).where(eq(s.productVariants.id, v.id))).rejects.toThrow();
  });
});

describe("duplicar y ocultar en vez de eliminar", () => {
  it("duplica como borrador sin stock, sin oferta y con SKU propio; la ficha sabe si se puede eliminar", async () => {
    const v = await makeVariant(4, "DUP-1");
    await publish(v.productId);
    await startFlashSale(adminId, { sku: "DUP-1", price: 500, hours: 24 });
    const copy = await duplicateProduct(adminId, v.productId);
    const again = await duplicateProduct(adminId, v.productId);
    const data = (await getAdminProduct(copy.id))!;
    expect(data.product).toMatchObject({ name: "Prod (copia)", active: false });
    expect(data.variants[0]).toMatchObject({ sku: "DUP-1-COPIA", price: 500, compareAtPrice: null, saleEndsAt: null, stockOnHand: 0, barcode: null });
    expect((await getAdminProduct(again.id))!.variants[0]!.sku).toBe("DUP-1-COPIA-2");
    expect(data.locked).toBe(false); // la copia nunca tuvo stock: se puede eliminar
    expect((await getAdminProduct(v.productId))!.locked).toBe(true); // el original tuvo stock inicial
  });
});
