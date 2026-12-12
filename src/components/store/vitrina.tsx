import Link from "next/link";
import type { ProductCard } from "@/modules/catalog/queries";
import { formatCLP } from "@/modules/chile";
import { ProductImage } from "./product-card";
import { Destello } from "./shell";
import { VitrinaShell } from "./vitrina-shell";

/** Publicidad flotante a la derecha: solo en pantallas anchas, donde queda en el margen y no tapa el catálogo (.vitrina). */
export function Vitrina({ items, offers }: { items: ProductCard[]; offers: boolean }) {
  if (!items.length) return null;
  const [first, ...rest] = items;
  return (
    <VitrinaShell>
      <p className="etiqueta flex items-center gap-1.5 text-[0.65rem] text-ink">
        <Destello className="size-3.5 animate-destello text-leaf" />
        {offers ? "Relámpagos" : "Te recomendamos"}
      </p>
      <Link href={`/producto/${first!.slug}`} className="group mt-2 block">
        <div className="relative aspect-square overflow-hidden rounded-xl">
          <ProductImage url={first!.imageUrl} alt="" brand={first!.brandName} label={first!.name} sizes="160px" />
        </div>
        <p className="mt-2 line-clamp-2 text-xs font-semibold leading-snug group-hover:text-leaf">{first!.name}</p>
        <Price p={first!} />
      </Link>
      <ul className="mt-3 space-y-2 border-t border-ink/10 pt-3">
        {rest.map((p) => (
          <li key={p.id}>
            <Link href={`/producto/${p.slug}`} className="group flex items-center gap-2">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                <ProductImage url={p.imageUrl} alt="" brand={p.brandName} label={p.name} sizes="56px" thumb />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-[0.7rem] font-semibold leading-snug group-hover:text-leaf">{p.name}</p>
                <Price p={p} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Link href={offers ? "/ofertas" : "/productos"} className="mt-3 block text-center text-xs font-semibold text-leaf underline underline-offset-2 hover:text-ink">
        {offers ? "Ver todos los Relámpagos" : "Ver el catálogo"}
      </Link>
    </VitrinaShell>
  );
}

function Price({ p }: { p: ProductCard }) {
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
      <span className="rotulo rounded-[3px] bg-fleje px-1.5 text-base text-ink">{formatCLP(p.price)}</span>
      {p.compareAtPrice != null && <s className="text-[0.65rem] text-muted">{formatCLP(p.compareAtPrice)}</s>}
    </p>
  );
}
