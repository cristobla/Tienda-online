import Form from "next/form";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ConsentLink } from "./analytics";
import { LOGO_FULL_VIEWBOX, LOGO_SPARK, LOGO_TAG, LOGO_TAG_Y, LOGO_VIEWBOX, LOGO_WORD } from "./logo-paths";
import { MobileMenu } from "./mobile-menu";
import { formatPhone, mapsLink, socialLinks, storeAddressLine, type StoreSettings, whatsappUrl } from "@/lib/site";
import type { CategoryNode } from "@/modules/categories/queries";
import { formatCLP } from "@/modules/chile";

/**
 * Buscador del catálogo: formulario GET a /productos?q= (funciona sin JavaScript). Con JavaScript, next/form navega
 * sin recargar el documento (encabezado y carrito se quedan; antes cada búsqueda recargaba la página entera).
 */
export function SearchBar({ id, placeholder = "Busca por producto, marca o código", large = false }: { id: string; placeholder?: string; large?: boolean }) {
  return (
    <Form action="/productos" role="search" className="relative flex w-full items-center">
      <label htmlFor={id} className="sr-only">
        Buscar productos
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder={placeholder}
        className={`w-full min-w-0 rounded-full border-[1.5px] transition-colors placeholder:text-muted focus:bg-white ${
          large ? "border-ink bg-white py-4 pl-6 pr-16 text-lg sm:pr-36" : "border-transparent bg-mist py-2.5 pl-5 pr-14 hover:border-line focus:border-leaf"
        }`}
      />
      <button className={`absolute ${large ? "btn-buy right-2 size-12 sm:w-auto sm:px-5" : "btn-ink right-1 size-10"}`}>
        <Icon name="search" />
        <span className={large ? "sr-only sm:not-sr-only" : "sr-only"}>Buscar</span>
      </button>
    </Form>
  );
}

/** Marca: gota menta sobre tinta (la misma del favicon, src/app/icon.svg). */
export function BrandMark({ className = "size-10" }: { className?: string }) {
  return (
    // El destello de Barak sobre tinta (igual a icon.svg y a Documents/Barak-diseno/logo/barak-icono.svg).
    <svg viewBox="0 0 40 40" aria-hidden className={`shrink-0 ${className}`}>
      <rect width="40" height="40" rx="8.8" className="fill-ink" />
      <path d="M20 6.8Q22.24 17.76 30.56 20Q22.24 22.24 20 33.2Q17.76 22.24 9.44 20Q17.76 17.76 20 6.8Z" className="fill-menta" />
    </svg>
  );
}

/** El destello de Barak (firma de la marca): estrella de 4 puntas en el color del texto (`currentColor`). */
export function Destello({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      <path fill="currentColor" d="M20 0Q23.4 16.6 36 20Q23.4 23.4 20 40Q16.6 23.4 4 20Q16.6 16.6 20 0Z" />
    </svg>
  );
}

/**
 * Logo de la cabecera: la palabra «Barak» en trazos vectoriales (no depende de la fuente cargada) con el destello,
 * que gira y brilla al pasar el mouse. El nombre completo de la tienda queda como texto accesible.
 */
export function Logo({ name, className = "" }: { name: string; className?: string }) {
  return (
    <Link href="/" aria-label={`${name}, inicio`} className={`group flex items-center ${className}`}>
      <svg viewBox={LOGO_VIEWBOX} aria-hidden className="h-9 w-auto shrink-0 sm:h-10">
        <path d={LOGO_WORD} className="fill-ink" />
        <path
          d={LOGO_SPARK}
          className="fill-menta transition-transform duration-500 ease-spring [transform-box:fill-box] [transform-origin:center] group-hover:rotate-45 group-hover:scale-125"
        />
      </svg>
    </Link>
  );
}

/** Botón fijo de WhatsApp (solo si la tienda guardó su número), con un saludo ya escrito. */
export function WhatsAppButton({ phone, store }: { phone: string; store: string }) {
  return (
    <a
      href={whatsappUrl(phone, `Hola ${store}, tengo una consulta.`)}
      target="_blank"
      rel="noopener"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-2 rounded-full bg-ink py-3 pl-3.5 pr-3.5 text-sm font-semibold text-white ring-2 ring-white transition-transform duration-300 ease-spring hover:-translate-y-0.5 focus-visible:outline-menta sm:pr-5"
    >
      <Icon name="chat" className="size-5 text-menta" />
      <span className="sr-only sm:not-sr-only">Escríbenos</span>
      <span className="sr-only"> por WhatsApp</span>
    </a>
  );
}

/** Número de pasillo de cada categoría raíz (01, 02…): el orden es el del panel. */
export const aisle = (i: number) => String(i + 1).padStart(2, "0");

export function StoreHeader({
  roots,
  cartCount,
  name,
  pickup,
  freeFrom,
  onSale,
}: {
  roots: CategoryNode[];
  cartCount: number;
  name: string;
  pickup: boolean;
  freeFrom: number | null;
  /** Hay productos en oferta: muestra el enlace a /ofertas. */
  onSale: boolean;
}) {
  return (
    <header className="relative z-30 border-b border-line bg-white">
      <div className="bg-ink text-white/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:text-[0.8rem]">
          <p className="flex items-center gap-2">
            <Icon name="truck" className="size-4 shrink-0 text-menta" />
            {freeFrom !== null ? `Despacho gratis sobre ${formatCLP(freeFrom)}` : "Despacho a todo Chile"}
            <span aria-hidden className="text-menta max-[389px]:hidden">
              ·
            </span>
            <span className="max-[389px]:hidden">{pickup ? "Retiro gratis en tienda" : "Precios con IVA incluido"}</span>
          </p>
          <span className="hidden gap-4 sm:flex">
            <Link href="/seguimiento" className="subrayado text-white focus-visible:outline-menta">
              Sigue tu pedido
            </Link>
            <Link href="/info/ayuda" className="subrayado text-white focus-visible:outline-menta">
              Centro de ayuda
            </Link>
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 sm:gap-x-3 gap-y-3 px-4 py-3 md:gap-x-8 md:py-4">
        {/* Menú del celular: panel en un <dialog> modal (ver MobileMenu). */}
        <MobileMenu roots={roots.map((c) => ({ id: c.id, slug: c.slug, name: c.name, children: c.children.map((s) => ({ id: s.id, slug: s.slug, name: s.name })) }))} onSale={onSale} />

        <Logo name={name} className="min-w-0 justify-self-start md:col-start-1" />

        <div className="col-span-3 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1 md:w-full md:max-w-2xl md:justify-self-center">
          <SearchBar id="buscar" />
        </div>

        <div className="col-start-3 flex items-center gap-1 justify-self-end sm:gap-2">
          <Link href="/cuenta" className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-semibold transition-colors hover:bg-mist active:bg-mist">
            <Icon name="user" className="size-6" />
            <span className="sr-only sm:not-sr-only">Mi cuenta</span>
          </Link>
          <Link href="/carrito" className="btn-ink min-h-11 py-2 pl-3 pr-3 text-sm sm:pl-3.5 sm:pr-4">
            <Icon name="cart" className="size-5" />
            <span className="sr-only sm:not-sr-only">Carrito</span>
            {cartCount > 0 && (
              <>
                <span className="sr-only"> ({cartCount === 1 ? "1 producto" : `${cartCount} productos`})</span>
                {/* key: al cambiar la cantidad el contador se vuelve a montar y repite el "pop". */}
                <span key={cartCount} aria-hidden className="relative grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-menta px-1 text-[0.7rem] font-bold text-ink">
                  {cartCount > 99 ? "99+" : cartCount}
                  {/* Firma de la marca: un destello salta del contador cada vez que cambia. */}
                  <Destello className="pointer-events-none absolute -right-2.5 -top-3 size-3.5 animate-destello-salto text-menta motion-reduce:hidden" />
                </span>
              </>
            )}
          </Link>
        </div>
      </div>

      {/* Las categorías raíz son los "pasillos" de la tienda, numerados. */}
      <nav aria-label="Categorías" className="hidden border-t border-line md:block">
        <ul className="mx-auto flex max-w-7xl items-stretch gap-1 px-4 text-sm font-semibold">
          <li>
            <Link href="/productos" className="flex items-center gap-2 py-3 pr-4 text-leaf-dark">
              <Icon name="grid" className="size-4" />
              <span className="subrayado">Todos los productos</span>
            </Link>
          </li>
          {roots.map((c, i) => (
            // El submenú se abre con el mouse o al llegar con el teclado (focus-within).
            <li key={c.id} className="group relative">
              <Link
                href={`/categoria/${c.slug}`}
                className="relative flex items-baseline gap-2 px-3 py-3 transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-leaf after:transition-transform after:duration-300 after:ease-out group-focus-within:after:scale-x-100 hover:text-leaf-dark hover:after:scale-x-100"
              >
                <span aria-hidden className="etiqueta text-[0.62rem] text-leaf">
                  {aisle(i)}
                </span>
                {c.name}
              </Link>
              {c.children.length > 0 && (
                <ul className="invisible absolute left-0 top-full z-40 min-w-60 translate-y-2 rounded-2xl border border-line bg-white p-2 font-normal opacity-0 shadow-lift transition-[opacity,translate,visibility] duration-300 ease-out group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {c.children.map((s) => (
                    <li key={s.id}>
                      <Link href={`/categoria/${s.slug}`} className="block rounded-xl px-3 py-2 transition-colors hover:bg-mist hover:text-leaf-dark">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          {onSale && (
            <li className="ml-auto">
              <Link href="/ofertas" className="flex items-center gap-1.5 py-3 pl-3 font-bold text-oferta hover:underline">
                <Destello className="size-4" />
                Relámpagos
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}

const HELP = [
  { href: "/seguimiento", label: "Sigue tu pedido" },
  { href: "/info/despacho", label: "Despacho y retiro" },
  { href: "/info/cambios", label: "Cambios y devoluciones" },
  { href: "/info/ayuda", label: "Preguntas frecuentes" },
  { href: "/info/contacto", label: "Contacto" },
];
const LEGAL = [
  { href: "/info/terminos", label: "Términos y condiciones" },
  { href: "/info/privacidad", label: "Política de privacidad" },
];

export function StoreFooter({ roots, settings: st, consent = false }: { roots: CategoryNode[]; settings: StoreSettings; consent?: boolean }) {
  const col = "space-y-1 text-sm text-white/75";
  const head = "etiqueta mb-4 text-menta";
  const link = "subrayado inline-block py-1 transition-colors hover:text-white";
  return (
    <footer className="relative mt-28 bg-ink text-white [&_:focus-visible]:outline-menta">
      <div aria-hidden className="borde-espuma absolute inset-x-0 bottom-full h-[1.3rem]" />
      {/* Con el botón flotante de WhatsApp, el final del pie deja espacio para que no tape el último enlace. */}
      <div className={`mx-auto max-w-7xl px-4 pt-14 ${st.whatsapp ? "pb-28 sm:pb-12" : "pb-12"}`}>
        <div className="flex flex-col gap-8 border-b border-white/15 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="rotulo max-w-3xl text-display">
            Casa limpia, <span className="calado text-menta">compra simple.</span>
          </p>
          <Link href="/productos" className="btn-buy shrink-0 self-start px-6 py-3 lg:self-auto">
            Ver el catálogo
            <Icon name="arrow" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pt-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            {/* Logo completo en negativo sobre la banda tinta. */}
            <p>
              <svg viewBox={LOGO_FULL_VIEWBOX} role="img" aria-label={st.name} className="h-16 w-auto">
                <path d={LOGO_WORD} className="fill-white" />
                <path d={LOGO_SPARK} className="fill-menta" />
                <path d={LOGO_TAG} transform={`translate(0 ${LOGO_TAG_Y})`} className="fill-white/70" />
              </svg>
            </p>
            <p className="mt-4 max-w-xs text-sm text-white/75">{st.description}</p>
            {socialLinks(st).length > 0 && (
              <ul aria-label="Redes sociales" className="mt-5 flex flex-wrap gap-2 text-sm">
                {socialLinks(st).map((l) => (
                  <li key={l.label}>
                    <a href={l.url} rel="me noopener" target="_blank" className="inline-block rounded-full border border-white/30 px-3.5 py-1.5 transition-colors hover:border-menta hover:text-menta">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {/* Solo se muestra el contacto guardado en el panel (no se publican datos inventados). */}
            {(st.email || st.whatsapp || st.hours || st.storeAddress) && (
              <dl className="mt-5 space-y-1 text-sm text-white/75">
                {st.email && (
                  <div className="flex gap-2">
                    <dt className="font-semibold text-white">Correo:</dt>
                    <dd>
                      <a href={`mailto:${st.email}`} className={link}>
                        {st.email}
                      </a>
                    </dd>
                  </div>
                )}
                {st.whatsapp && (
                  <div className="flex gap-2">
                    <dt className="font-semibold text-white">WhatsApp:</dt>
                    <dd>
                      <a href={whatsappUrl(st.whatsapp)} rel="noopener" target="_blank" className={link}>
                        {formatPhone(st.whatsapp)}
                      </a>
                    </dd>
                  </div>
                )}
                {storeAddressLine(st) && (
                  <div className="flex gap-2">
                    <dt className="font-semibold text-white">Local:</dt>
                    <dd>
                      <a href={mapsLink(st)!} rel="noopener" target="_blank" className={link}>
                        {storeAddressLine(st)}
                      </a>
                    </dd>
                  </div>
                )}
                {st.hours && (
                  <div className="flex gap-2">
                    <dt className="font-semibold text-white">Horario:</dt>
                    <dd>{st.hours}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          <nav aria-label="Categorías del pie">
            <h2 className={head}>Pasillos</h2>
            <ul className={col}>
              {roots.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.slug}`} className={link}>
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/productos" className={link}>
                  Todos los productos
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Ayuda">
            <h2 className={head}>Ayuda</h2>
            <ul className={col}>
              {HELP.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={link}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Legal">
            <h2 className={head}>Legal</h2>
            <ul className={col}>
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={link}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-5 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {st.name} · Chile
          </p>
          <p>
            Precios en pesos chilenos (CLP) con IVA incluido.
            {consent && (
              <>
                {" · "}
                <ConsentLink className="underline-offset-2 hover:text-white hover:underline" />
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
