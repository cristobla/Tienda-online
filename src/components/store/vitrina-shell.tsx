"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";

/** Vitrina flotante: se cierra por un día (cookie que lee el layout) y no distrae en la compra. */
export function VitrinaShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [closed, setClosed] = useState(false);
  if (closed || /^\/(carrito|checkout|pedido|pago|seguimiento)/.test(path)) return null;
  return (
    <aside aria-label="Vitrina de la semana" className="vitrina fixed right-3 top-1/2 z-30 w-44 -translate-y-1/2 rounded-[1.25rem] bg-white p-3 shadow-lift ring-1 ring-ink/10 motion-safe:animate-drop-in">
      <button
        type="button"
        aria-label="Cerrar vitrina"
        className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-ink text-white ring-2 ring-white hover:bg-leaf focus-visible:outline-menta"
        onClick={() => {
          document.cookie = "vitrina=off; path=/; max-age=86400; samesite=lax";
          setClosed(true);
          document.getElementById("contenido")?.focus();
        }}
      >
        <Icon name="close" className="size-3.5" />
      </button>
      {children}
    </aside>
  );
}
