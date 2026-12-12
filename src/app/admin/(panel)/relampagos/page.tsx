import type { Metadata } from "next";
import Link from "next/link";
import { AdminForm, DangerButton, Select, Submit, Text } from "@/components/admin/form";
import { Badge, PageHeader, Section, Table } from "@/components/admin/ui";
import { requireStaffPage } from "@/modules/auth/guard";
import { FLASH_HOURS, listFlashSales } from "@/modules/catalog/flash";
import { discountPercent } from "@/modules/catalog/pricing";
import { formatCLP, formatDateTime } from "@/modules/chile";
import { endFlashAction, startFlashAction } from "./actions";

export const metadata: Metadata = { title: "Relámpagos" };

const HOURS_LABEL: Record<number, string> = { 24: "24 horas", 48: "48 horas", 72: "3 días", 168: "7 días", 0: "Sin término (lo terminas tú)" };

/** «en 5 h 12 min» o «en 2 días». */
function left(end: Date, now: number) {
  const m = Math.max(0, Math.round((end.getTime() - now) / 60_000));
  if (m >= 48 * 60) return `en ${Math.floor(m / 1440)} días`;
  return m >= 60 ? `en ${Math.floor(m / 60)} h ${m % 60} min` : `en ${m} min`;
}

export default async function FlashSalesPage() {
  await requireStaffPage("catalog:write");
  const sales = await listFlashSales();
  const now = Date.now();

  return (
    <>
      <PageHeader title="Relámpagos" />
      <div className="grid max-w-5xl gap-6">
        <Section title="Nuevo Relámpago">
          <AdminForm action={startFlashAction} className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
            <Text name="sku" label="SKU o código de barras" required placeholder="Ej.: 7790990003664" hint="Está en la ficha del producto." />
            <Text name="price" label="Precio Relámpago ($)" type="number" min={1} step={1} inputMode="numeric" required hint="Menor que el precio normal." />
            <Select
              name="hours"
              label="Duración"
              initial="24"
              options={FLASH_HOURS.map((h) => ({ value: String(h), label: HOURS_LABEL[h]! }))}
              hint="La tienda muestra la cuenta regresiva."
            />
            <Submit>Activar</Submit>
          </AdminForm>
          <p className="mt-4 text-sm text-muted">
            El precio normal de hoy queda como «antes» (una oferta real). Al terminar vuelve solo. Antes de activar, revisa que el precio deje al menos
            20 % de margen (plan de ofertas en la carpeta privada <code>/datos</code>). La tabaquería nunca se publicita: no la pongas aquí.
          </p>
        </Section>

        <Section title={`Vigentes (${sales.length})`}>
          <Table head={["Producto", "Precio", "Termina", "Disponible", ""]} empty="No hay Relámpagos activos.">
            {sales.map((r) => {
              const pct = discountPercent(r);
              return (
                <tr key={r.variantId}>
                  <td>
                    <Link href={`/admin/productos/${r.productId}`} className="font-semibold text-leaf hover:underline">
                      {r.product}
                    </Link>
                    <span className="block text-xs text-muted">
                      {r.variant} · <span className="font-mono">{r.sku}</span>
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      {!r.active && <Badge tone="off">No publicado</Badge>}
                      {!r.hasImage && <Badge tone="warn">Sin foto: no sale en el carrusel</Badge>}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="font-semibold">{formatCLP(r.price)}</span> <s className="text-xs text-muted">{formatCLP(r.compareAtPrice!)}</s>
                    {pct != null && <span className="block text-xs font-semibold text-oferta">−{pct} %</span>}
                  </td>
                  <td className="text-sm">
                    {r.saleEndsAt ? (
                      <>
                        {formatDateTime(r.saleEndsAt)}
                        <span className="block text-xs text-muted">{left(r.saleEndsAt, now)}</span>
                      </>
                    ) : (
                      <span className="text-muted">Sin término</span>
                    )}
                  </td>
                  <td>{r.stock > 0 ? r.stock : <Badge tone="bad">Agotado</Badge>}</td>
                  <td className="whitespace-nowrap text-right">
                    <a href={`/admin/afiches/${encodeURIComponent(r.sku)}`} className="mr-3 text-sm font-semibold text-leaf hover:underline">
                      Afiche
                    </a>
                    <DangerButton action={endFlashAction.bind(null, r.variantId)} confirm={`¿Terminar el Relámpago de «${r.product}»? Vuelve el precio normal de ${formatCLP(r.compareAtPrice!)}.`}>
                      Terminar
                    </DangerButton>
                  </td>
                </tr>
              );
            })}
          </Table>
        </Section>
      </div>
    </>
  );
}
