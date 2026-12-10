# Auditoría del catálogo y de la página (Fase 1, 2026-12-10)

Diagnóstico, sin cambios. La tabla por producto (584 filas) está en `docs/AUDITORIA-productos.md` y se genera con `datos/auditoria.mts`. Los márgenes se calculan con el costo real de la caja y están en `/datos/margenes.csv`, fuera del repositorio porque es público.

## Resumen
- **Publicados:** 584 productos; 43 en borrador (21 productos de demostración antiguos, 8 antiguos fusionados con su producto de la caja y 14 de la caja: repetidos o sin categoría).
- **Por prioridad:** 567 alta y 17 media. Casi todos son «alta» por falta de foto.
- **Lo más grave para vender:**
  1. Precios bajo el costo.
  2. Stock ficticio.
  3. Productos sin foto.
  4. Datos de contacto vacíos.

## Avance de la Fase 2 (2026-12-10)
| Problema | Antes | Después | Qué se hizo |
|---|---|---|---|
| Sin foto | 537 | **493** | 44 fotos oficiales de la marca (1:1, 1200 px, WebP), verificadas una a una (`docs/FOTOS.md`). El resto, con guía para fotos propias, en `docs/FOTOS_PENDIENTES.md` |
| Sin descripción | 545 | **0** | Textos de Codex validados: beneficio primero y sin promesas que el envase no hace |
| Sin descripción para Google | 545 | **0** | Igual |
| Sin contenido neto | 550 | **165** | Tomado del nombre solo cuando el número aparece en él. El formato ya no dice «Unidad», sino «750 ml» o «20 unidades» |

La tabla de abajo es la foto inicial de la Fase 1; el estado vigente de cada producto está en `docs/AUDITORIA-productos.md`.

## Problemas por producto (cantidad de productos)
| Problema | Productos | Prioridad | Qué hacer |
|---|---|---|---|
| Sin foto | 537 | Alta | Fase 2: fotos oficiales de marca (1:1, 1200 px, WebP) o fotos propias; el resto a `FOTOS_PENDIENTES.md` |
| Sin descripción | 545 | Media | Fase 2: beneficio primero y después especificaciones, sin promesas que el envase no hace |
| Sin descripción para Google | 545 | Baja | Fase 2: hoy no tienen descripción en el buscador |
| Sin contenido neto (ml, g) | 550 | Baja | Fase 2: sacarlo del nombre; así se muestra el precio por litro o kilo y entra al feed de Google |
| Stock de demostración (ficticio) | 534 | Media | Reemplazarlo por el stock real antes de vender (decisión del dueño) |
| **Margen bajo el 20 %** | **122** | **Alta** | Revisar costo o precio. **24 se venden bajo el costo** y 23 dejan entre 0 y 10 %. La lista por producto está en `/datos/margenes.csv` (privado: con el precio a la vista, el margen revela el costo). Puede ser un costo mal cargado en la caja o una venta a pérdida: lo decide el dueño |
| Sin marca | 59 | Baja | Revisar el nombre de la caja; varios no la mencionan |
| Foto bajo 1200 px o no cuadrada | 51 | Media | Son las fotos propias del local: llevarlas a 1:1, 1200 px y WebP |
| Precio estimado, no está en la caja | 27 | Alta | Son productos antiguos cargados desde fotos que no se encontraron en la exportación: confirmar precio y código o despublicarlos |
| Sin costo de compra | 27 | Media | Los mismos 27: sin costo no se puede calcular el margen |
| Precio alto (caja o display) | 1 | Media | «Máquina de afeitar Schick Prestobarba embalaje», $55.920: confirmar si es caja por mayor y nombrarlo así |
| Etiquetas | 584 | Media | No existen en la tienda; falta implementar la taxonomía de `AGENTS.md` §5 |

## Problemas generales
**Datos del negocio y confianza**
- **Datos de la tienda vacíos en `/admin/tienda`:** correo, WhatsApp, horario, dirección, Instagram y retiro en el local. Sin ellos no aparecen el botón de WhatsApp, el contacto del pie, la franja «Visítanos» ni el retiro gratis. Es lo que más confianza da y lo que falta.
- **Páginas legales:** Términos y Privacidad siguen «pendientes»; deben venir revisadas por un abogado. Ayuda, Despacho y Cambios ya tienen texto.
- **Datos bancarios:** la transferencia muestra datos de ejemplo (solo en local); faltan los reales en `/admin/pagos/configuracion`.

**Textos y coherencia de marca**
- **Nombres:** los 558 nuevos están bien escritos («Desodorante Rexona Invisible 150 ml»), pero el formato aparece como «Unidad» en la tarjeta porque falta el contenido neto.
- **Fotos:** las 47 fotos propias tienen fondos y encuadres distintos, y 537 productos muestran el envase dibujado. El catálogo se ve desparejo.
- **Marca:** Destello Barak está aplicada en la cabecera, portada, pie y Relámpagos.

**Navegación**
- **Filtro de marcas:** tiene 125 marcas en una sola lista. En el celular es muy largo; conviene ordenarlas por cantidad o agregarles un buscador.
- **Subcategorías casi vacías:** Cocina, Cepillos y peines y Guantes tienen 1 producto; Bolsas de basura 2; Cuidado del calzado y Cuidado del auto 3. Se ven pobres frente a Cuidado capilar (136) y Desodorantes (108). Son justo los formatos de distribuidora que buscan condominios y oficinas.
- **Sin etiquetas:** no se puede navegar por Packs, Por mayor o Formato familiar, que es lo que buscan condominios y almacenes.

**Móvil y velocidad**
- **Móvil:** se revisó a fondo en la Fase 16 (menú, toques de 44 px, sin desbordes). Se volverá a revisar con el catálogo nuevo en la Fase 6.
- **Velocidad:** el servidor local responde el catálogo en unos 30 ms. **No se midió** la carga en un celular real ni Lighthouse; queda para la Fase 6.

**SEO básico**
- **Títulos y direcciones:** cada producto tiene título y dirección limpia (`/producto/<nombre>`). El mapa del sitio lista 750 direcciones y el feed de Google solo incluye productos con foto (47 hoy).
- **Descripciones:** sin descripción para Google en 545 productos.
- **Texto alternativo:** 2 de 64 imágenes no lo tienen.

**Checkout y pagos**
- **Funciona:** la compra como invitado con transferencia, el despacho por región y los cupones.
- **Falta:**
  - tarifas de despacho reales (las del panel son de prueba);
  - Mercado Pago (espera la validación de la cuenta);
  - stock real.

## No verificado en esta fase
- Calidad visual de cada foto propia (solo se midió el tamaño).
- Que los 571 productos clasificados correspondan a lo que de verdad hay en la góndola.
- Carga en celular real.
