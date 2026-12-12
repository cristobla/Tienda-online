"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Carrusel del héroe con scroll-snap: sin JavaScript se desliza con el dedo o la barra; con JavaScript suma flechas,
 * puntos y avance automático. El avance se detiene con el mouse encima, con el foco dentro, con la pestaña oculta y con
 * «reducir movimiento»; al deslizarlo con el dedo o con el botón de pausa se detiene del todo (WCAG 2.2.2).
 */
export function Carousel({ label, titles, interval = 7000, children }: { label: string; titles: string[]; interval?: number; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (el) el.scrollTo({ left: ((i + n) % n) * el.clientWidth, behavior: reduced() ? "auto" : "smooth" });
    },
    [n],
  );

  // La activa es la que está a la vista: también al deslizar con el dedo o al llegar con Tab a un enlace de otra diapositiva.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { root: el, threshold: 0.6 },
    );
    for (const c of el.children) io.observe(c);
    return () => io.disconnect();
  }, [n]);

  useEffect(() => {
    if (paused || hold || n < 2 || reduced()) return;
    const t = setTimeout(() => document.visibilityState === "visible" && go(active + 1), interval);
    return () => clearTimeout(t);
  }, [active, paused, hold, n, interval, go]);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label={label}
      className="relative"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
    >
      <div
        ref={track}
        onPointerDown={(e) => e.pointerType !== "mouse" && setPaused(true)}
        className="carrusel flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((s, i) => (
          <div
            key={i}
            data-i={i}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${n}: ${titles[i] ?? ""}`}
            className="flex w-full shrink-0 snap-start"
          >
            {s}
          </div>
        ))}
      </div>

      {n > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center sm:bottom-6">
          <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-white/95 p-1 text-ink shadow-[0_2px_0_rgb(16_42_51/0.14)] ring-1 ring-ink/10">
            <button type="button" onClick={() => go(active - 1)} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-mist" aria-label="Diapositiva anterior">
              <Icon name="arrow" className="size-4 rotate-180" />
            </button>
            <ul className="flex items-center gap-1 px-1">
              {slides.map((_, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Ir a ${titles[i] ?? `la diapositiva ${i + 1}`}`}
                    aria-current={i === active ? "true" : undefined}
                    className="group/punto grid h-11 place-items-center px-1"
                  >
                    <span className={`block h-2.5 rounded-full transition-[width,background-color] duration-(--mov-reordenar) ease-out ${i === active ? "w-7 bg-ink" : "w-2.5 bg-ink/25 group-hover/punto:bg-ink/50"}`} />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => go(active + 1)} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-mist" aria-label="Diapositiva siguiente">
              <Icon name="arrow" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="grid size-11 place-items-center rounded-full transition-colors hover:bg-mist"
              aria-label={paused ? "Reanudar el avance automático" : "Pausar el avance automático"}
            >
              <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-current">
                {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z" />}
              </svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/** Fila de productos que se desliza de lado (con flechas en escritorio). Los hijos son los `li` de las tarjetas. */
export function Rail({ label, children }: { label: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = list.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(update, [update]);

  const move = (dir: 1 | -1) => {
    const el = list.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduced() ? "auto" : "smooth" });
  };

  return (
    <div className="relative">
      <ul
        ref={list}
        onScroll={update}
        aria-label={label}
        className="carrusel -mx-1 grid snap-x snap-mandatory auto-cols-[minmax(11rem,46%)] grid-flow-col gap-x-3 overflow-x-auto px-1 pb-2 sm:auto-cols-[minmax(13rem,31%)] sm:gap-x-5 lg:auto-cols-[calc((100%-3.75rem)/4)] [&>li]:snap-start"
      >
        {children}
      </ul>
      {(["start", "end"] as const).map((side) => (
        <button
          key={side}
          type="button"
          onClick={() => move(side === "start" ? -1 : 1)}
          disabled={edge[side]}
          aria-label={side === "start" ? "Ver productos anteriores" : "Ver más productos"}
          className={`absolute top-[34%] z-20 hidden size-12 place-items-center rounded-full bg-white text-ink shadow-lift ring-1 ring-ink/10 transition-opacity duration-(--mov-micro) hover:bg-mist disabled:pointer-events-none disabled:opacity-0 md:grid ${side === "start" ? "-left-5" : "-right-5"}`}
        >
          <Icon name="arrow" className={`size-4 ${side === "start" ? "rotate-180" : ""}`} />
        </button>
      ))}
    </div>
  );
}
