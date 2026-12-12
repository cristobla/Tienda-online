import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AttributeFields, ProductFields } from "@/components/admin/catalog-fields";
import { AdminForm, DangerButton, Select, Submit, Text } from "@/components/admin/form";
import { Badge, ButtonLink, PageHeader, Section, Table } from "@/components/admin/ui";
import { requireStaffPage } from "@/modules/auth/guard";
import { listAllBrands } from "@/modules/brands/admin";
import { getAdminProduct } from "@/modules/catalog/admin";
import { loadAttributeDefinitions } from "@/modules/catalog/queries";
import { listCategoryTree } from "@/modules/categories/admin";
import { loadCategories } from "@/modules/categories/queries";
import { formatCLP } from "@/modules/chile";
import { deleteImageAction, deleteProductAction, duplicateProductAction, hideProductAction, makeImagePrimaryAction, updateImageAction, updateProductAction, uploadImagesAction } from "../actions";
import { UploadForm } from "./upload-form";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ creado?: string; copia?: string }> };

async function load(id: string) {
  return z.uuid().safeParse(id).success ? getAdminProduct(id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await load((await params).id))?.product.name ?? "Producto" };
}

export default async function EditProductPage({ params, searchParams }: Props) {
  await requireStaffPage("catalog:write");
  const data = await load((await params).id);
  if (!data) notFound();
  const { product, variants, images, locked } = data;
  const [categories, brands, defs, { adIds }] = await Promise.all([listCategoryTree(), listAllBrands(), loadAttributeDefinitions(), loadCategories()]);
  const ads = new Set(adIds);

  return (
    <>
      <PageHeader title={product.name} back={{ href: "/admin/productos", label: "Productos" }}>
        {product.active && <ButtonLink href={`/producto/${product.slug}`} variant="plain">Ver en la tienda ↗</ButtonLink>}
        {product.active && variants[0] && ads.has(product.categoryId ?? "") && (
          // <a> y no Link: es una imagen PNG, no una página.
          <a
            href={`/admin/afiches/${encodeURIComponent((variants.find((v) => v.isDefault) ?? variants[0]).sku)}`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-leaf hover:text-leaf"
          >
            Afiche para redes ↗
          </a>
        )}
        <ButtonLink href={`/admin/auditoria?tipo=product&id=${product.id}`} variant="plain">Historial</ButtonLink>
        <form action={duplicateProductAction.bind(null, product.id)}>
          <button className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-leaf hover:text-leaf">Duplicar</button>
        </form>
      </PageHeader>
      {(await searchParams).creado && (
        <p role="status" className="mb-6 rounded-md border border-leaf/40 bg-white px-4 py-3 text-sm font-medium text-leaf-dark">
          Producto creado. Agrega fotos y, si corresponde, más formatos.
        </p>
      )}
      {(await searchParams).copia && (
        <p role="status" className="mb-6 rounded-md border border-leaf/40 bg-white px-4 py-3 text-sm font-medium text-leaf-dark">
          Copia creada como borrador (oculta). Cambia el nombre, el SKU y el código de barras del formato, sube su foto y márcala «Visible en la tienda».
        </p>
      )}

      <div className="grid max-w-5xl gap-6">
        <Section title="Datos del producto">
          <AdminForm action={updateProductAction.bind(null, product.id)}>
            <ProductFields product={product} categories={categories} brands={brands.map((b) => b.brand)} />
            <AttributeFields defs={defs} scope="PRODUCT" values={product.attributes} />
            <Submit />
          </AdminForm>
        </Section>

        <section id="variantes" className="scroll-mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Variantes</h2>
            <ButtonLink href={`/admin/productos/${product.id}/variantes/nueva`} variant="plain">
              Agregar variante
            </ButtonLink>
          </div>
          <Table head={["Presentación", "SKU", "Precio", "Bodega", "Reservado", "Disponible", "Estado"]}>
            {variants.map((v) => {
              const available = v.stockOnHand - v.stockReserved;
              return (
                <tr key={v.id}>
                  <td>
                    <Link href={`/admin/productos/${product.id}/variantes/${v.id}`} className="font-semibold hover:text-leaf hover:underline">
                      {v.name}
                    </Link>
                    {v.isDefault && <span className="ml-2 text-xs text-muted">principal</span>}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">{v.sku}</td>
                  <td className="whitespace-nowrap">
                    {formatCLP(v.price)}
                    {v.compareAtPrice && <s className="ml-1 text-xs text-muted">{formatCLP(v.compareAtPrice)}</s>}
                  </td>
                  <td>{v.stockOnHand}</td>
                  <td>{v.stockReserved}</td>
                  <td>
                    {available <= 0 ? <Badge tone="bad">0</Badge> : available <= v.minimumStock ? <Badge tone="warn">{available}</Badge> : available}
                  </td>
                  <td>{v.active ? <Badge tone="ok">A la venta</Badge> : <Badge tone="off">Pausada</Badge>}</td>
                </tr>
              );
            })}
          </Table>
        </section>

        <Section title="Imágenes">
          {images.length > 0 && (
            <ul className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img, n) => (
                // La clave incluye el orden: al reordenar ("Hacer principal") el formulario se rearma con los valores nuevos.
                <li key={`${img.id}:${img.sortOrder}`} className="rounded-md border border-line p-3">
                  <div className="relative mb-3 aspect-square overflow-hidden rounded-sm bg-mist">
                    <Image src={img.url} alt={img.alt} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-contain" />
                    {n === 0 && <span className="absolute left-2 top-2 rounded-sm bg-leaf px-2 py-0.5 text-xs font-bold text-white">Principal</span>}
                  </div>
                  {n > 0 && (
                    <AdminForm action={makeImagePrimaryAction.bind(null, img.id)} className="mb-3">
                      <Submit variant="plain" pendingText="Cambiando…">
                        Hacer principal
                      </Submit>
                    </AdminForm>
                  )}
                  <AdminForm action={updateImageAction.bind(null, img.id)} className="space-y-3">
                    <Text name="alt" label="Texto alternativo" initial={img.alt} maxLength={200} hint="Describe la foto (accesibilidad y SEO)." />
                    <div className="grid grid-cols-2 gap-2">
                      <Select name="variantId" label="Variante" initial={img.variantId} empty="Todas" options={variants.map((v) => ({ value: v.id, label: v.name }))} />
                      <Text name="sortOrder" label="Orden" type="number" min={0} initial={img.sortOrder} required />
                    </div>
                    <Submit variant="plain">Guardar</Submit>
                  </AdminForm>
                  <div className="mt-2">
                    <DangerButton action={deleteImageAction.bind(null, img.id)} confirm="¿Eliminar esta imagen?">
                      Eliminar
                    </DangerButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <UploadForm action={uploadImagesAction.bind(null, product.id)} />
        </Section>

        {locked ? (
          <Section title="Sacar de la tienda">
            <p className="mb-3 text-sm text-muted">
              Este producto tuvo stock o ventas, así que no se elimina (se perdería el historial de inventario y pedidos). Ocultarlo lo saca de la
              tienda y se puede deshacer cuando quieras.
            </p>
            {product.active ? (
              <DangerButton action={hideProductAction.bind(null, product.id)} confirm={`¿Ocultar «${product.name}» de la tienda?`}>
                Ocultar de la tienda
              </DangerButton>
            ) : (
              <Badge tone="off">Oculto: no aparece en la tienda</Badge>
            )}
          </Section>
        ) : (
          <Section title="Eliminar producto">
            <p className="mb-3 text-sm text-muted">Nunca tuvo stock ni ventas, así que se puede eliminar del todo (no se puede deshacer).</p>
            <DangerButton action={deleteProductAction.bind(null, product.id)} confirm={`¿Eliminar «${product.name}» definitivamente? No se puede deshacer.`}>
              Eliminar producto
            </DangerButton>
          </Section>
        )}
      </div>
    </>
  );
}
