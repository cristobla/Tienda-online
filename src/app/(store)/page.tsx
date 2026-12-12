import type { StaticImageData } from "next/image";
import Image from "next/image";
import Link from "next/link";
import fondoBotiquin from "@/assets/portada/heroe-botiquin.webp";
import fondoHogar from "@/assets/portada/heroe-hogar.webp";
import fondoLocal from "@/assets/portada/heroe-local.webp";
import fondoRelampago from "@/assets/portada/heroe-relampago.webp";
import pasilloAccesorios from "@/assets/portada/pasillo-accesorios.webp";
import pasilloBotiquin from "@/assets/portada/pasillo-botiquin.webp";
import pasilloHigiene from "@/assets/portada/pasillo-higiene.webp";
import pasilloHogar from "@/assets/portada/pasillo-hogar.webp";
import { Icon, type IconName } from "@/components/icons";
import { Carousel, Rail } from "@/components/store/carrusel";
import { CuentaRegresiva } from "@/components/store/cuenta-regresiva";
import { JsonLd } from "@/components/store/json-ld";
import { MapaLocal } from "@/components/store/mapa-local";
import { Coleccion, Gondola, heroButton, Letrero, Rayo, Slide, Spot, LetreroRelampago, type Tone, TramosPrecio } from "@/components/store/portada";
import { ProductGrid, ProductCard as ProductTile } from "@/components/store/product-card";
import { aisle, Destello } from "@/components/store/shell";
import { env } from "@/lib/env";
import { formatPhone, mapsLink, pickupAvailable, socialLinks, storeAddressLine, whatsappUrl } from "@/lib/site";
import { listTopBrands } from "@/modules/brands/queries";
import { discountPercent } from "@/modules/catalog/pricing";
import { listProducts } from "@/modules/catalog/queries";
import { type CategoryNode, loadCategories, pathTo, subtreeIds } from "@/modules/categories/queries";
import { getSettings } from "@/modules/settings";
import { listShippingRates } from "@/modules/shipping";

// Fondo de cada pasillo (categoría raíz) según su orden en el panel.
const AISLE_TINTS = ["bg-agua", "bg-leaf-soft", "bg-arena", "bg-mist"];
// Foto de ambiente de cada pasillo (ya desenfocada al procesarla) y el velo de su color para que el texto se lea.
const AISLE_PHOTOS: Record<string, StaticImageData> = {
  "higiene-personal": pasilloHigiene,
  "aseo-del-hogar": pasilloHogar,
  accesorios: pasilloAccesorios,
  "botiquin-y-bienestar": pasilloBotiquin,
};
const AISLE_SCRIMS = ["bg-agua/70", "bg-leaf-soft/70", "bg-arena/70", "bg-mist/70"];

// Productos estrella del héroe, elegidos por el dueño (2026-12-11). Van después de los Relámpagos reales, si los hay;
// si uno deja de estar publicado, sin stock o sin foto, su diapositiva no aparece. Los textos solo dicen lo del envase.
const ESTRELLAS: { sku: string; tone: Tone; bg?: StaticImageData; kicker: string; title: string; sub: string; text: string }[] = [
  { sku: "7804918453247", tone: "ink", bg: fondoRelampago, kicker: "Precio Barak", title: "Creatina", sub: "Infor Pro Sport · 300 g", text: "Monohidrato micronizada en pote de 300 g, a precio de distribuidora." },
  { sku: "7800038046307", tone: "barak", kicker: "Temporada de verano", title: "Repelente", sub: "Repelex Forte en spray", text: "Spray de 165 ml para el patio, el parque o las vacaciones." },
];

// Colecciones de la portada: subcategorías de pasillos distintos con buenas fotos (el título es su nombre real).
const COLECCIONES = ["bebe", "cuidado-capilar", "suplementos-y-vitaminas", "limpiadores"];

function SectionTitle({ id, kicker, title, href, link }: { id: string; kicker: string; title: string; href?: string; link?: string }) {
  return (
    <div className="revelar mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <p className="etiqueta text-leaf">{kicker}</p>
        <h2 id={id} className="rotulo mt-2 text-display">
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="group/ver inline-flex min-h-11 shrink-0 items-center gap-2.5 font-semibold text-leaf-dark transition-colors hover:text-ink">
          {link}
          <span className="grid size-9 place-items-center rounded-full bg-leaf-soft transition-transform duration-300 ease-out group-hover/ver:translate-x-1">
            <Icon name="arrow" className="size-4" />
          </span>
        </Link>
      )}
    </div>
  );
}

const arrow = <Icon name="arrow" className="size-4" />;

export default async function Home() {
  const { nav: roots, adIds, bySlug, parentOf } = await loadCategories();
  const ads = new Set(adIds);
  // Solo lo que se puede publicitar (la tabaquería nunca aparece en la portada).
  const inAds = (n: CategoryNode) => subtreeIds(n).filter((id) => ads.has(id));
  const scope = { categoryIds: adIds };
  const collections = COLECCIONES.map((slug) => bySlug.get(slug)).filter((n): n is CategoryNode => !!n && inAds(n).length > 0);
  const starSkus = ESTRELLAS.map((e) => e.sku);

  // Tramos «Precios de distribuidora»: fotos de cada rango (sin repetir entre tramos) y conteo acumulado con stock.
  const TRAMOS = [990, 1990, 2990, 4990];
  const [featured, latest, brands, st, sale, stars, rates, aisles, cols, cheapest, ranges] = await Promise.all([
    listProducts(scope, { featured: true }, { pageSize: 14 }),
    listProducts({ ...scope, withImage: true }, { inStock: true }, { sort: "nuevos", pageSize: 12 }),
    listTopBrands(adIds, 18),
    getSettings(),
    // La portada muestra solo productos con foto; los Relámpagos sin foto siguen en /ofertas.
    listProducts({ ...scope, onSale: true, withImage: true }, { inStock: true }, { pageSize: 8 }),
    listProducts({ ...scope, skus: starSkus }, { inStock: true }, { pageSize: starSkus.length }),
    listShippingRates(),
    Promise.all(roots.map((r) => listProducts({ categoryIds: inAds(r) }, {}, { pageSize: 8 }))),
    Promise.all(collections.map((c) => listProducts({ categoryIds: inAds(c) }, {}, { pageSize: 12 }))),
    // «Desde»: el precio real más bajo con stock de cada colección.
    Promise.all(collections.map((c) => listProducts({ categoryIds: inAds(c) }, { inStock: true }, { sort: "precio_asc", pageSize: 1 }))),
    Promise.all(TRAMOS.map((max, i) => listProducts(scope, { inStock: true, minPrice: i ? TRAMOS[i - 1]! + 1 : undefined, maxPrice: max }, { pageSize: 3 }))),
  ]);
  let acc = 0;
  const tramos = TRAMOS.map((max, i) => ({ max, total: (acc += ranges[i]!.total), products: ranges[i]!.items.filter((p) => p.imageUrl) }))
    .filter((t) => t.products.length === 3);

  const place = storeAddressLine(st);
  const pickup = pickupAvailable(st);
  const rootIndex = (slug: string) => roots.findIndex((r) => r.slug === slug);
  // Góndolas del héroe: productos con foto que no sean ya una estrella (no repetir el mismo producto en dos diapositivas).
  const shelf = (i: number) => (i < 0 ? [] : aisles[i]!.items.filter((p) => p.imageUrl && !starSkus.includes(p.sku)).slice(0, 3));

  // Héroe: primero los Relámpagos reales, luego las estrellas, el pasillo nuevo, el de aseo y el local.
  const slides: { title: string; render: (first: boolean) => React.ReactNode }[] = [];
  for (const p of sale.items.filter((x) => x.imageUrl).slice(0, 3))
    slides.push({
      title: `Relámpago: ${p.name}`,
      render: (first) => (
        <Slide
          offer
          first={first}
          tone="ink"
          bg={fondoRelampago}
          kicker={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-oferta px-3 py-1 text-white">
              <Rayo className="size-3.5" />
              Relámpago
            </span>
          }
          title={`−${discountPercent(p)} %`}
          sub={p.name}
          text={
            p.saleEndsAt ? (
              <>
                Precio rebajado hasta que termine el Relámpago o se agote el stock.
                <span className="mt-3 block">
                  <CuentaRegresiva end={p.saleEndsAt} className="rounded-full bg-white/10 px-3.5 py-1.5 text-base text-white ring-1 ring-white/25" />
                </span>
              </>
            ) : (
              "Precio rebajado mientras dure el stock."
            )
          }
          actions={
            <Link href={`/producto/${p.slug}`} className={heroButton("ink")}>
              Ver la oferta {arrow}
            </Link>
          }
          visual={<Spot p={p} priority={first} />}
        />
      ),
    });
  for (const e of ESTRELLAS) {
    const p = stars.items.find((x) => x.sku === e.sku);
    if (p?.imageUrl)
      slides.push({
        title: `${e.title}: ${e.sub}`,
        render: (first) => (
          <Slide
            first={first}
            tone={e.tone}
            bg={e.bg}
            kicker={
              <>
                <Destello className="size-3.5" />
                {e.kicker}
              </>
            }
            title={e.title}
            sub={e.sub}
            text={e.text}
            actions={
              <Link href={`/producto/${p.slug}`} className={heroButton(e.tone)}>
                Ver producto {arrow}
              </Link>
            }
            visual={<Spot p={p} priority={first} />}
          />
        ),
      });
  }
  const bi = rootIndex("botiquin-y-bienestar");
  if (shelf(bi).length === 3)
    slides.push({
      title: "Botiquín y bienestar",
      render: (first) => (
        <Slide
          first={first}
          tone="hoja"
          bg={fondoBotiquin}
          kicker={`Pasillo ${aisle(bi)} · nuevo`}
          title="Botiquín"
          sub="y bienestar"
          text={`Primeros auxilios, insumos médicos, salud sexual, suplementos y línea natural: ${aisles[bi]!.total.toLocaleString("es-CL")} productos.`}
          actions={
            <Link href={`/categoria/${roots[bi]!.slug}`} className={heroButton("hoja")}>
              Ver el pasillo {arrow}
            </Link>
          }
          visual={<Gondola products={shelf(bi)} priority={first} />}
        />
      ),
    });
  const ai = rootIndex("aseo-del-hogar");
  if (shelf(ai).length === 3)
    slides.push({
      title: "Aseo del hogar",
      render: (first) => (
        <Slide
          first={first}
          tone="barak"
          bg={fondoHogar}
          kicker={`Pasillo ${aisle(ai)}`}
          title="Aseo"
          sub="del hogar"
          text="Lavalozas, cloro, limpiadores y detergentes, con el precio por litro o kilo a la vista."
          actions={
            <Link href={`/categoria/${roots[ai]!.slug}`} className={heroButton("barak")}>
              Ver el pasillo {arrow}
            </Link>
          }
          visual={<Gondola products={shelf(ai)} priority={first} />}
        />
      ),
    });
  if (place && st.storeAddress)
    slides.push({
      title: pickup ? "Retiro gratis en el local" : "Nuestro local",
      render: (first) => (
        <Slide
          first={first}
          tone="arena"
          bg={fondoLocal}
          kicker={pickup ? "Compra en línea" : "Nuestro local"}
          title={pickup ? "Retiro gratis" : "Visítanos"}
          sub={st.storeCommune ? `en ${st.storeCommune}` : undefined}
          text={pickup ? `Elige «Retiro en el local» al pagar y pasa a buscar tu pedido a ${st.storeAddress}.` : `Te esperamos en ${place}.`}
          actions={
            <>
              <a href={mapsLink(st)!} target="_blank" rel="noopener" className={heroButton("arena")}>
                <Icon name="pin" className="size-4" />
                Cómo llegar
              </a>
              {/* En el celular sobra (todo el sitio es el catálogo) y obligaba a dos filas de botones. */}
              <Link href="/productos" className={`${heroButton("arena", false)} max-sm:hidden`}>
                Ver el catálogo
              </Link>
            </>
          }
          visual={<Letrero address={st.storeAddress!} place={[st.storeCommune, st.storeRegion].filter(Boolean).join(" · ")} />}
        />
      ),
    });

  const regions = rates.filter((r) => r.cost != null).length;
  const benefits: { icon: IconName; title: string; text: string }[] = [
    pickup
      ? { icon: "store", title: "Retiro gratis", text: `En nuestro local${st.storeCommune ? ` de ${st.storeCommune}` : ""}.` }
      : { icon: "chat", title: "Atención cercana", text: "Te ayudamos con tu pedido antes y después." },
    { icon: "truck", title: regions > 0 && regions === rates.length ? "Despacho a todo Chile" : "Despacho a domicilio", text: "Costo y plazo según tu comuna, antes de pagar." },
    { icon: "tag", title: "Precio por litro o kilo", text: "Compara formatos y elige el que te conviene." },
    { icon: "shield", title: "Compra segura", text: "Pago con medios chilenos reconocidos." },
  ];
  const total = aisles.reduce((n, a) => n + a.total, 0);
  const facts = [
    { value: total.toLocaleString("es-CL"), label: "productos en la tienda" },
    { value: String(roots.length), label: roots.length === 1 ? "pasillo" : "pasillos" },
    regions > 0 && { value: String(regions), label: regions === 1 ? "región con despacho" : "regiones con despacho" },
    pickup && { value: "Gratis", label: "retiro en el local" },
  ].filter((f): f is { value: string; label: string } => !!f);
  const latestWithPhoto = latest.items;
  const collectionKicker = (c: CategoryNode) => {
    const root = pathTo(c, parentOf)[0]!; // pathTo siempre incluye la categoría misma
    const i = roots.findIndex((r) => r.id === root.id);
    return i >= 0 ? `Pasillo ${aisle(i)} · ${root.name}` : root.name;
  };

  // Para buscadores: la tienda (con sus redes, cuando existan), el local físico (si hay dirección) y el buscador interno.
  // El local usa los mismos nombre, dirección y teléfono que la ficha de Google Maps (deben coincidir).
  const siteLd = [
    {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      name: st.name,
      url: env.APP_URL,
      logo: `${env.APP_URL}/icon.svg`,
      email: st.email ?? undefined,
      telephone: st.whatsapp ?? undefined,
      sameAs: socialLinks(st).map((l) => l.url),
    },
    st.storeAddress && {
      "@context": "https://schema.org",
      "@type": "Store",
      name: st.name,
      url: env.APP_URL,
      image: `${env.APP_URL}/opengraph-image`,
      telephone: st.whatsapp ?? undefined,
      email: st.email ?? undefined,
      address: {
        "@type": "PostalAddress",
        streetAddress: st.storeAddress,
        addressLocality: st.storeCommune ?? undefined,
        addressRegion: st.storeRegion ?? undefined,
        addressCountry: "CL",
      },
      hasMap: mapsLink(st),
      sameAs: socialLinks(st).map((l) => l.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: st.name,
      url: env.APP_URL,
      potentialAction: { "@type": "SearchAction", target: `${env.APP_URL}/productos?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ].filter(Boolean);

  return (
    <>
      <JsonLd data={siteLd} />
      <h1 className="sr-only">{st.name}: precio de distribuidora, cariño de barrio</h1>

      {/* Héroe a todo el ancho (sin el relleno de `bleed`: cada diapositiva centra su propio contenido). */}
      {slides.length > 0 && (
        <div className="-mt-8 mx-[calc(50%-50cqw)]">
          <Carousel label="Ofertas y novedades de la tienda" titles={slides.map((s) => s.title)}>
            {slides.map((s, i) => s.render(i === 0))}
          </Carousel>
        </div>
      )}

      <section aria-label="Beneficios" className="bleed border-b border-line bg-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-line">
          {benefits.map((b) => (
            <li key={b.title} className="flex flex-col gap-2.5 py-5 sm:flex-row sm:items-start sm:gap-3.5 lg:px-6 lg:first:pl-0">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-menta/25 text-leaf-dark">
                <Icon name={b.icon} />
              </span>
              <span>
                <span className="rotulo block text-xl leading-tight">{b.title}</span>
                <span className="block text-sm text-muted">{b.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {sale.items.length > 0 && (
        <section aria-labelledby="ofertas" className="mt-16 sm:mt-20">
          <SectionTitle id="ofertas" kicker="Ofertas mientras dure el stock" title="Relámpagos" href="/ofertas" link="Ver todos los relámpagos" />
          <ProductGrid products={sale.items.slice(0, 4)} wide fill={<LetreroRelampago />} />
        </section>
      )}

      {tramos.length > 1 && (
        <section aria-labelledby="precios" className="bleed relative isolate mt-16 overflow-hidden bg-barak py-14 text-white sm:mt-20 sm:py-16 [&_:focus-visible]:outline-white">
          {/* Las ondas llevan máscara propia: van en una capa aparte para no enmascarar el contenido. */}
          <div aria-hidden className="ondas absolute inset-0 -z-10 [--ondas-color:rgb(255_255_255/0.09)] [--ondas-x:92%] [--ondas-y:20%]" />
          <div className="mx-auto max-w-7xl">
            <div className="revelar mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <p className="etiqueta text-menta">Todo con stock y precio a la vista</p>
                <h2 id="precios" className="rotulo mt-2 text-display">
                  Precios de distribuidora
                </h2>
              </div>
              <p className="max-w-sm text-white/85">Elige cuánto quieres gastar y ve todo lo que alcanza. Sin registrarte ni mínimo de compra.</p>
            </div>
            <TramosPrecio tramos={tramos} />
          </div>
        </section>
      )}

      {featured.items.length > 0 && (
        <section aria-labelledby="destacados" className="mt-16 sm:mt-20">
          <SectionTitle id="destacados" kicker="Elegidos por la tienda" title="Destacados" href="/productos" link="Ver todo el catálogo" />
          <Rail label="Productos destacados">
            {featured.items.map((p, i) => (
              <ProductTile key={p.id} p={p} index={i} />
            ))}
          </Rail>
        </section>
      )}

      {cols.some((c) => c.total > 0) && (
        <section aria-labelledby="colecciones" className="mt-20 sm:mt-24">
          <SectionTitle id="colecciones" kicker="Busca por categoría" title="¿Qué necesitas hoy?" />
          {/* En el celular, una fila que se desliza (cuatro letreros apilados eran una pared); desde sm, grilla. */}
          <ul className="carrusel -mx-4 grid snap-x snap-mandatory scroll-px-4 auto-cols-[82%] grid-flow-col gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid-flow-row sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&>li]:snap-start">
            {collections.map(
              (c, i) =>
                cols[i]!.total > 0 && (
                  <Coleccion
                    key={c.id}
                    href={`/categoria/${c.slug}`}
                    kicker={collectionKicker(c)}
                    title={c.name}
                    total={cols[i]!.total}
                    products={cols[i]!.items}
                    from={cheapest[i]!.items[0]?.price ?? null}
                    tone={i}
                  />
                ),
            )}
          </ul>
        </section>
      )}

      {roots.length > 0 && (
        <section aria-labelledby="pasillos" className="mt-20 sm:mt-24">
          <SectionTitle id="pasillos" kicker="Recorre la tienda" title="Elige tu pasillo" href="/productos" link="Ver todo el catálogo" />
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roots.map((c, i) => (
              <li key={c.id} className={`revelar group relative isolate flex min-h-[16rem] flex-col overflow-hidden rounded-[1.75rem] p-6 sm:min-h-[22rem] sm:p-8 ${AISLE_TINTS[i % AISLE_TINTS.length]}`}>
                {AISLE_PHOTOS[c.slug] && (
                  <>
                    <Image src={AISLE_PHOTOS[c.slug]!} alt="" fill placeholder="blur" sizes="(min-width: 768px) 50vw, 100vw" className="-z-20 scale-110 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.16]" />
                    <div aria-hidden className={`absolute inset-0 -z-10 ${AISLE_SCRIMS[i % AISLE_SCRIMS.length]}`} />
                  </>
                )}
                <span aria-hidden className="rotulo calado text-[clamp(5rem,10vw,7.5rem)] leading-[0.8] text-ink/80 group-hover:relleno">
                  {aisle(i)}
                </span>
                <span aria-hidden className="absolute right-6 top-6 grid size-12 place-items-center rounded-full bg-ink text-white transition-transform duration-500 ease-spring group-hover:-rotate-45 sm:right-8 sm:top-8">
                  <Icon name="arrow" />
                </span>
                <div className="mt-auto pt-8">
                  <p className="etiqueta text-ink/75">
                    Pasillo {aisle(i)} · {aisles[i]!.total.toLocaleString("es-CL")} productos
                  </p>
                  <h3 className="rotulo mt-2 text-title">
                    {/* Enlace estirado: todo el letrero lleva a la categoría; las subcategorías van encima (z-10). */}
                    <Link href={`/categoria/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">
                      {c.name}
                    </Link>
                  </h3>
                  {c.children.length > 0 && (
                    <ul className="relative z-10 mt-5 flex flex-wrap gap-2">
                      {c.children
                        .filter((sub) => ads.has(sub.id))
                        .map((sub) => (
                          <li key={sub.id}>
                            <Link href={`/categoria/${sub.slug}`} className="inline-flex min-h-10 items-center rounded-full bg-white/75 px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-ink hover:text-white">
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Quiénes somos y el local: que se note que detrás hay una tienda de verdad. */}
      <section aria-labelledby="nosotros" className="bleed mt-20 bg-ink py-16 text-white sm:mt-24 sm:py-20 [&_:focus-visible]:outline-menta">
        <div className={`mx-auto grid max-w-7xl items-center gap-12 ${place ? "lg:grid-cols-[1.05fr_1fr]" : ""}`}>
          <div>
            <p className="etiqueta text-menta">Quiénes somos</p>
            <h2 id="nosotros" className="rotulo mt-2 max-w-2xl text-display">
              Una distribuidora de barrio, <span className="calado text-menta">también en línea.</span>
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Somos {st.name}
              {st.storeCommune ? `, con local en ${st.storeCommune}` : ""}. Vendemos higiene personal, aseo del hogar, accesorios y botiquín a precio de distribuidora, con el precio
              por litro o kilo a la vista para que compares formatos.
            </p>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col-reverse border-t border-white/20 pt-4">
                  <dt className="mt-1.5 text-sm text-white/70">{f.label}</dt>
                  <dd className="rotulo text-4xl leading-none text-white sm:text-5xl">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {place && (
            <div className="overflow-hidden rounded-[1.75rem] bg-white text-ink">
              <div className="relative aspect-[4/3] sm:aspect-[16/10]">
                <MapaLocal query={`${place}, Chile`} title={`Mapa: ${st.name}, ${place}`} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                <div>
                  <p className="etiqueta text-leaf-dark">{pickup ? "Retiro gratis en el local" : "Visítanos"}</p>
                  <p className="mt-1.5 flex items-start gap-2 text-lg font-semibold">
                    <Icon name="pin" className="mt-1 size-5 shrink-0 text-leaf-dark" />
                    {place}
                  </p>
                  {st.hours && <p className="mt-1 pl-7 text-muted">{st.hours}</p>}
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href={mapsLink(st)!} target="_blank" rel="noopener" className="btn-ink px-5 py-3">
                    Cómo llegar {arrow}
                  </a>
                  {st.whatsapp && (
                    <a href={whatsappUrl(st.whatsapp)} target="_blank" rel="noopener" className="btn-line px-5 py-3">
                      <Icon name="chat" />
                      {formatPhone(st.whatsapp)}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {latestWithPhoto.length >= 4 && (
        <section aria-labelledby="nuevos" className="mt-20 sm:mt-24">
          <SectionTitle id="nuevos" kicker="Lo último en la góndola" title="Recién llegados" href="/productos?orden=nuevos" link="Ver más nuevos" />
          <Rail label="Productos recién llegados">
            {latestWithPhoto.map((p, i) => (
              <ProductTile key={p.id} p={p} index={i} />
            ))}
          </Rail>
        </section>
      )}

      {brands.length > 0 && (
        <section aria-labelledby="marcas" className="mt-20 sm:mt-24">
          <SectionTitle id="marcas" kicker="Encuentra tu marca" title="Marcas" href="/productos" link="Ver todas en el catálogo" />
          <ul className="revelar flex flex-wrap gap-2 sm:gap-3">
            {brands.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/marca/${b.slug}`}
                  className="rotulo inline-block rounded-full border-[1.5px] border-ink/15 px-4 py-2 text-base uppercase tracking-wide sm:px-5 sm:py-2.5 transition-colors hover:border-ink hover:bg-ink hover:text-white sm:text-2xl"
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
