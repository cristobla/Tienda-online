"use client";

import { useEffect, useState } from "react";

const fecha = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const dos = (n: number) => String(n).padStart(2, "0");

/**
 * Cuenta regresiva de un Relámpago con fecha de término REAL (nunca inventada). Sin JavaScript (y en el primer
 * render, igual en servidor y cliente) muestra la fecha; luego cuenta. Al llegar a cero dice «Terminó»: la tarea
 * periódica devuelve el precio normal en menos de un minuto.
 */
export function CuentaRegresiva({ end, className = "", label = "Termina en" }: { end: Date; className?: string; label?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const ms = now === null ? null : end.getTime() - now;
  let text: string;
  if (ms === null) text = `Hasta el ${fecha.format(end)}`;
  else if (ms <= 0) text = "Terminó";
  else {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    text = `${label} ${d > 0 ? `${d} d ` : ""}${dos(Math.floor((s % 86400) / 3600))}:${dos(Math.floor((s % 3600) / 60))}:${dos(s % 60)}`;
  }
  return (
    // role="timer" sin aria-live: el lector no anuncia cada segundo, pero lo lee al llegar a él.
    <span role="timer" className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden className="size-[1.1em] shrink-0" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5M9.5 2.5h5" />
      </svg>
      <time dateTime={end.toISOString()}>{text}</time>
    </span>
  );
}
