import { can } from "@/modules/auth/rbac";
import { getCurrentUser } from "@/modules/auth/session";
import { posterImage } from "@/modules/catalog/poster";
import { getPosterProduct } from "@/modules/catalog/queries";

/** Afiche para redes de un producto publicado (permiso catalog:read). `?fondo=` cambia el tema; `?descargar=1` lo baja. */
export async function GET(req: Request, { params }: { params: Promise<{ sku: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "catalog:read")) return new Response("No autorizado.", { status: 403 });
  const p = await getPosterProduct(decodeURIComponent((await params).sku));
  if (!p) return new Response("Producto no publicado o sin publicidad permitida.", { status: 404 });
  const q = new URL(req.url).searchParams;
  const image = await posterImage(p, q.get("fondo"));
  if (q.get("descargar")) image.headers.set("Content-Disposition", `attachment; filename="afiche-${p.slug}.png"`);
  image.headers.set("Cache-Control", "no-store");
  return image;
}
