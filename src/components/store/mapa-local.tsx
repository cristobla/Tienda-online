"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

/**
 * Mapa del local: un plano dibujado hasta que la persona pide el mapa real (Google no recibe nada antes del clic,
 * y la portada no carga un mapa que nadie mira). Sin JavaScript queda el enlace «Cómo llegar» de al lado.
 */
export function MapaLocal({ query, title }: { query: string; title: string }) {
  const [open, setOpen] = useState(false);
  if (open)
    return (
      <iframe
        title={title}
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 size-full border-0"
      />
    );
  return (
    <button type="button" onClick={() => setOpen(true)} className="plano group absolute inset-0 grid place-items-center text-ink">
      <span className="flex flex-col items-center gap-3">
        <span className="grid size-16 place-items-center rounded-full bg-ink text-menta shadow-lift transition-transform duration-500 ease-spring group-hover:-translate-y-1">
          <Icon name="pin" className="size-7" />
        </span>
        <span className="rounded-full bg-white px-5 py-2.5 font-semibold ring-1 ring-ink/10 transition-colors group-hover:bg-ink group-hover:text-white">Ver el mapa</span>
        <span className="text-xs font-medium text-ink/70">Se abre con Google Maps</span>
      </span>
    </button>
  );
}
