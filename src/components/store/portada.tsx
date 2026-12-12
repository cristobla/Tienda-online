import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import type { ProductCard } from "@/modules/catalog/queries";
import { formatCLP } from "@/modules/chile";
import { LOGO_FULL_VIEWBOX, LOGO_SPARK, LOGO_TAG, LOGO_TAG_Y, LOGO_WORD } from "./logo-paths";
import { Fleje } from "./product-card";
import { Destello } from "./shell";

/*
 * Piezas de la portada (servidor). El héroe es un afiche por diapositiva, con el mismo lenguaje que los afiches para
 * redes (catalog/poster.tsx): producto real, fleje con el precio vigente, destello y textos grandes. Nada se dibuja
 * con IA: las fotos de producto son las del catálogo. Los fondos (`src/assets/portada`) son dirección de arte sin
 * productos ni textos, encargada a Codex (2026-12-12).
 */

/** Rayo de los Relámpagos: acompaña solo ofertas reales (con precio anterior verdadero). */
export function Rayo({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="currentColor" d="M14.2 1 4.5 13.6h6.3L9.6 23l9.9-12.9h-6.4z" />
    </svg>
  );
}

const TONES = {
  ink: "bg-ink text-white",
  barak: "bg-barak text-white",
  agua: "bg-agua text-ink",
  arena: "bg-arena text-ink",
  hoja: "bg-leaf-soft text-ink",
} as const;
export type Tone = keyof typeof TONES;
const isDark = (t: Tone) => t === "ink" || t === "barak";
// Velo sobre el fondo fotográfico: del color de la diapositiva, denso bajo el texto (arriba en el celular, a la izquierda
// en pantallas anchas) y transparente bajo el producto. Así el texto se lee sin importar la foto.
const SCRIMS: Record<Tone, string> = {
  ink: "from-ink via-ink/80 to-ink/10",
  barak: "from-barak via-barak/80 to-barak/10",
  agua: "from-agua via-agua/80 to-agua/10",
  arena: "from-arena via-arena/75 to-arena/0",
  hoja: "from-leaf-soft via-leaf-soft/75 to-leaf-soft/0",
};

/** Clases de los botones del héroe según el fondo (blanco sobre oscuro, tinta sobre claro). */
export function heroButton(tone: Tone, primary = true) {
  if (!isDark(tone)) return primary ? "btn-ink px-6 py-3" : "btn-line px-6 py-3";
  return primary
    ? "inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink transition-colors hover:bg-paper"
    : "inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold text-white ring-[1.5px] ring-white/70 transition-colors hover:bg-white/10";
}

/** Una diapositiva del héroe: texto grande a la izquierda y la vitrina (producto, góndola o letrero) a la derecha. */
export function Slide({
  tone,
  kicker,
  title,
  sub,
  text,
  actions,
  visual,
  offer = false,
  first = false,
  bg,
}: {
  tone: Tone;
  kicker: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  text: React.ReactNode;
  actions: React.ReactNode;
  visual: React.ReactNode;
  offer?: boolean;
  first?: boolean;
  /** Fondo fotográfico opcional; sin él, las ondas de agua de siempre. */
  bg?: StaticImageData;
}) {
  const dark = isDark(tone);
  return (
    <article className={`relative isolate flex w-full overflow-hidden ${TONES[tone]} ${dark ? "[&_:focus-visible]:outline-menta" : ""}`}>
      {bg && (
        <>
          <Image src={bg} alt="" fill priority={first} placeholder="blur" sizes="100vw" className="-z-20 object-cover object-right" />
          <div aria-hidden className={`absolute inset-0 -z-10 bg-linear-to-b md:bg-linear-to-r md:via-40% md:to-75% ${SCRIMS[tone]}`} />
        </>
      )}
      <div aria-hidden className={`${bg ? "hidden" : "ondas"} absolute inset-0 -z-10 [--ondas-x:76%] [--ondas-y:46%] ${dark ? "[--ondas-color:rgb(255_255_255/0.13)]" : ""}`} />
      {offer && <Rayo className="absolute -right-[4%] top-1/2 -z-10 h-[150%] w-auto -translate-y-1/2 text-oferta/30" />}
      {/* pb: espacio para los controles del carrusel, que van encima del borde inferior. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 content-center items-center gap-6 px-4 pb-[5.5rem] pt-7 sm:gap-8 sm:pb-24 sm:pt-12 md:grid-cols-[1.05fr_0.95fr] md:gap-10 lg:pt-14">
        <div className={first ? "animate-rise" : undefined}>
          <p className={`etiqueta flex flex-wrap items-center gap-2 ${dark ? "text-white/90" : "text-leaf-dark"}`}>{kicker}</p>
          <h2 className="rotulo mt-3 text-[clamp(2.75rem,1.6rem+6vw,7rem)] leading-[0.86]">{title}</h2>
          {sub && <p className="rotulo mt-2 text-[clamp(1.5rem,1.1rem+1.6vw,2.4rem)] leading-none">{sub}</p>}
          <p className={`mt-3 max-w-md text-[0.95rem] sm:mt-5 sm:text-lg ${dark ? "text-white/85" : "text-ink/80"}`}>{text}</p>
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-7">{actions}</div>
        </div>
        <div className={first ? "animate-rise [animation-delay:160ms]" : undefined}>{visual}</div>
      </div>
    </article>
  );
}

/** Producto estrella: su foto en un círculo blanco (las fotos de proveedor son de fondo blanco) con su fleje. */
export function Spot({ p, priority = false }: { p: ProductCard; priority?: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-[11.5rem] sm:max-w-[20rem] lg:max-w-[25rem]">
      <div className="relative aspect-square rounded-full bg-white shadow-[0_0_0_0.7rem_rgb(255_255_255/0.12),0_0_0_1.6rem_rgb(255_255_255/0.06)]">
        {p.imageUrl && (
          <Image src={p.imageUrl} alt="" fill priority={priority} sizes="(min-width: 1024px) 25rem, (min-width: 640px) 20rem, 11.5rem" className="object-contain p-[15%]" />
        )}
      </div>
      <div className="absolute -left-10 bottom-[4%] w-32 -rotate-3 sm:-left-6 sm:w-44">
        <Fleje v={p} from={p.maxPrice > p.price} />
      </div>
      <Destello className="absolute right-[4%] top-[2%] size-7 animate-destello text-menta" />
      <Destello className="absolute -right-3 bottom-[30%] size-4 animate-destello text-white [animation-delay:1.2s]" />
    </div>
  );
}

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1"];

/** Tramo de góndola: tres productos reales sobre la repisa tinta, cada uno con su precio colgando. */
export function Gondola({ products, priority = false }: { products: ProductCard[]; priority?: boolean }) {
  const items = products.filter((p) => p.imageUrl).slice(0, 3);
  return (
    <div aria-hidden className="mx-auto w-full max-w-[19rem] sm:max-w-[30rem] lg:max-w-[34rem]">
      <ul className="grid grid-cols-3 items-end gap-2.5 sm:gap-4">
        {items.map((p, i) => (
          <li key={p.id} className={`relative overflow-hidden rounded-t-2xl bg-white ring-1 ring-ink/10 ${i === 1 ? "aspect-[4/5]" : "aspect-[10/11]"}`}>
            <Image src={p.imageUrl!} alt="" fill priority={priority} sizes="(min-width: 1024px) 11rem, 30vw" className="object-contain p-2.5 sm:p-3.5" />
          </li>
        ))}
      </ul>
      <div className="relative z-[1] h-2.5 rounded-[3px] bg-ink" />
      <ul className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {items.map((p, i) => (
          <li key={p.id}>
            <span className={`-mt-0.5 ml-1.5 inline-block rounded-[3px] bg-fleje px-2 pb-1 pt-1.5 text-ink shadow-[0_2px_0_rgb(16_42_51/0.14)] ${TILTS[i]}`}>
              {p.maxPrice > p.price && <span className="block text-[0.6rem] font-semibold uppercase">Desde</span>}
              <span className="block text-xl font-extrabold leading-none tracking-tight [font-stretch:66%] sm:text-2xl">{formatCLP(p.price)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Letrero del local: el logo en negativo y la dirección, como el cartel de la entrada. En el celular se reduce a una
 * franja con el destello (el héroe no puede ocupar toda la pantalla).
 */
export function Letrero({ address, place }: { address: string; place: string }) {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[21rem] sm:max-w-[26rem]">
      <div className="-rotate-2 rounded-[1.75rem] bg-ink px-5 py-5 text-white shadow-lift sm:px-7 sm:pb-8 sm:pt-7">
        <svg viewBox={LOGO_FULL_VIEWBOX} className="hidden h-16 w-auto sm:block">
          <path d={LOGO_WORD} className="fill-white" />
          <path d={LOGO_SPARK} className="fill-menta" />
          <path d={LOGO_TAG} transform={`translate(0 ${LOGO_TAG_Y})`} className="fill-white/70" />
        </svg>
        <div className="flex items-center gap-4 sm:mt-6 sm:block sm:border-t sm:border-white/15 sm:pt-5">
          <Destello className="size-10 shrink-0 text-menta sm:hidden" />
          <div>
            <p className="etiqueta text-menta">Nuestro local</p>
            <p className="rotulo mt-1.5 text-2xl leading-none sm:text-4xl">{address}</p>
            <p className="mt-1.5 text-sm text-white/75 sm:text-base">{place}</p>
          </div>
        </div>
      </div>
      <span className="absolute -top-4 right-3 grid size-12 place-items-center rounded-full bg-white text-leaf-dark shadow-lift ring-1 ring-ink/10 sm:-top-5 sm:size-16">
        <Icon name="pin" className="size-5 sm:size-7" />
      </span>
      <Destello className="absolute -left-2 bottom-8 hidden size-6 animate-destello text-leaf sm:block" />
    </div>
  );
}

const FAN = [
  "left-[3%] w-[37%] origin-bottom -rotate-[8deg] group-hover:-translate-x-1.5 group-hover:-rotate-[11deg]",
  "left-1/2 z-10 w-[41%] -translate-x-1/2 group-hover:-translate-y-2",
  "right-[3%] w-[37%] origin-bottom rotate-[8deg] group-hover:translate-x-1.5 group-hover:rotate-[11deg]",
];

/** Colección (subcategoría) en grande, con tres productos reales en abanico. Todo el letrero es un enlace. */
export function Coleccion({ href, kicker, title, total, products, tint }: { href: string; kicker: string; title: string; total: number; products: ProductCard[]; tint: string }) {
  const items = products.filter((p) => p.imageUrl).slice(0, 3);
  return (
    <li className={`revelar group relative flex min-h-[20rem] flex-col overflow-hidden rounded-[1.75rem] p-6 ${tint}`}>
      <p className="etiqueta pr-14 text-ink/70">{kicker}</p>
      <h3 className="rotulo mt-2 max-w-[82%] text-[clamp(2.1rem,1.6rem+1.3vw,2.8rem)] leading-[0.9]">
        {/* Enlace estirado: el letrero completo lleva a la colección. */}
        <Link href={href} className="after:absolute after:inset-0 after:z-20 after:content-['']">
          {title}
        </Link>
      </h3>
      <p className="mt-2 text-sm font-semibold text-ink/70">{total.toLocaleString("es-CL")} productos</p>
      <div aria-hidden className="relative mt-auto h-40 pt-6">
        {items.map((p, i) => (
          <div key={p.id} className={`absolute bottom-0 aspect-[4/5] overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-ink/10 transition-transform duration-500 ease-out ${FAN[i]}`}>
            <Image src={p.imageUrl!} alt="" fill sizes="(min-width: 1024px) 9rem, 30vw" className="object-contain p-2" />
          </div>
        ))}
      </div>
      <span aria-hidden className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-ink text-white transition-transform duration-500 ease-spring group-hover:-rotate-45">
        <Icon name="arrow" className="size-4" />
      </span>
    </li>
  );
}
