import { and, asc, eq, sql } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { brands } from "@/db/schema";

export type Brand = typeof brands.$inferSelect;

/** Marcas activas, por nombre. Una marca inactiva no tiene página ni aparece en filtros. */
export const listBrands = cache(() => db.select().from(brands).where(eq(brands.active, true)).orderBy(asc(brands.name)));

/** Marcas activas con al menos un producto publicado (portada): una marca sin productos no se ofrece. */
export const listBrandsInUse = cache(() =>
  db
    .select()
    .from(brands)
    .where(and(eq(brands.active, true), sql`EXISTS (SELECT 1 FROM "products" p WHERE p."brand_id" = "brands"."id" AND p."active")`))
    .orderBy(asc(brands.name)),
);

/**
 * Marcas de la portada: las que tienen más productos publicados con foto dentro de las categorías dadas
 * (la portada pasa `adIds`: las marcas de tabaquería no se muestran, porque no se publicitan).
 */
export function listTopBrands(categoryIds: string[], limit: number) {
  const inScope = sql`p."active" AND p."brand_id" = "brands"."id" AND p."category_id" = ANY(${sql.param(categoryIds)}::uuid[])`;
  return db
    .select()
    .from(brands)
    .where(and(eq(brands.active, true), sql`EXISTS (SELECT 1 FROM "products" p WHERE ${inScope})`))
    .orderBy(sql`(SELECT count(*) FROM "products" p WHERE ${inScope} AND EXISTS (SELECT 1 FROM "product_images" i WHERE i."product_id" = p."id")) DESC`, asc(brands.name))
    .limit(limit);
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  return (await listBrands()).find((b) => b.slug === slug) ?? null;
}
