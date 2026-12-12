# Bitácora de Distribuidora Barak

Decisiones (qué, quién y por qué) y lista de tareas vigente. Lo más nuevo va arriba. Quien retome el trabajo empieza leyendo esta página y `AGENTS.md`.

## Tareas

Plan de 6 fases pedido por el dueño el 2026-12-10 (rama `fase-22-catalogo-y-ofertas`).

| Fase | Estado | Qué falta |
|---|---|---|
| 0. Fuente única de verdad | ✅ | — |
| 1. Auditoría | ✅ | Se regenera tras cada corrección (`datos/auditoria.mts`) |
| 2. Corrección del catálogo | 🟡 | Hecho: textos de todo lo publicado, contenido neto, y fotos revisadas una a una (636 de 1.304 publicados tienen foto; 12 fotos propias bajo el estándar ya reemplazadas). Falta: etiquetas comerciales (esperan OK en `IDEAS.md`) y fotos propias o de Gava para lo que no aparezca |
| 3. Encargo a Antigravity (precios) | 🟡 | Encargo listo; el dueño lo pega en Antigravity. Falta validar lo que devuelva |
| 4. Estrategia de ofertas | 🟡 | Borrador con costos reales y calendario de 4 semanas; falta confirmarlo contra la competencia y la tasa real de Mercado Pago |
| 5. Base de marca | ✅ | Se mantiene Destello Barak; `PRODUCTOS_VIRALES.md` listo |
| 6. Verificación final | ✅ (2026-12-10) | Catálogo, ficha, carrito y checkout en escritorio y celular (375 px, sin desborde lateral). Repetir cuando lleguen los precios de la competencia y el stock real |

**Pendientes heredados:**
- Mercado Pago: la cuenta espera la validación de Mercado Pago; el dueño pega el token de prueba.
- Stock real que reemplace al de demostración.
- Tarifas reales de despacho (las del panel son de prueba).
- Publicar en un servidor propio con dominio.
- Textos legales revisados por un abogado.

## Decisiones

### 2026-12-12 (madrugada): revisión completa del diseño (rama `fase-28-revision-diseno`)
- **Dueño:** «haz una revisión completa, puntúa el diseño». **Claude:** nota 8/10 (identidad 9, portada 8,5, carrito y checkout 8,5, celular 8,5, ficha 7,5, catálogo 7, fotos 6). Lo que más resta: 646 productos sin foto y descripciones de una línea.
- Ajustes: subcategorías en una fila deslizable en el celular (eran 4 filas); filtro de marcas con las 10 con más productos + las marcadas y «Ver todas las marcas (N)» en `<details>` (eran 229 seguidas); ruta de navegación del celular reducida a «‹ categoría madre»; marcas de la portada más compactas en el celular.

### 2026-12-12 (noche): portada solo con fotos y fotos de repisa retiradas (rama `fase-27-portada-solo-fotos`)
- **Dueño:** «aún veo fotos con fondo» y que la portada muestre solo productos con foto. **Claude:** se midió el borde de las 681 fotos; las únicas con fondo eran las 28 «propias del local» (repisa, varias unidades y otros productos; tres mostraban un producto distinto: chupete Simond's → máquinas Schick, esponjas Ultra Clean → discos Aileda, insecticida Killer → Brillex). Se retiraron con `deleteImage` (auditado; 30 fotos con las secundarias); copia en `Tienda-fotos/retiradas-2026-12-12` y originales en `Tienda-fotos/entrada*`.
- `Scope.withImage` (catalog/queries): la portada pide Relámpagos y Recién llegados solo con foto; los Relámpagos sin foto siguen en `/ofertas`. Si hay menos de cuatro con foto, `LetreroRelampago` completa la fila (regla de la oferta, sin urgencia falsa).
- Búsqueda por código de barras en tiendas Shopify: 36 coincidencias, 22 de baja resolución; de 14 revisadas a mano se aplicaron 5. Total: 658 con foto, 646 pendientes. Las búsquedas automáticas ya rinden ~1 %: lo que falta sale del banco de fotos de Gava o de fotos propias con fondo blanco.

### 2026-12-12 (tarde): «Precios de distribuidora» y fotos recuperadas (rama `fase-26-precios-y-fotos`)
- **Dueño:** seguir puliendo la portada y que se note que hay muchos productos a buen precio. **Claude:** franja «Precios de distribuidora» (tras los Relámpagos): cuatro tramos «Hasta $990 / $1.990 / $2.990 / $4.990», cada uno un tramo de góndola con fotos reales del rango y el conteo acumulado de productos con stock; enlaza al catálogo filtrado (`precio_max` + `disponible`). Sin tabaquería (`adIds`). Se quitó «con boleta» del texto: la tienda aún no emite boleta electrónica.
- **Fotos, ronda 5:** Codex buscó 696 productos (668 sin foto + 28 propias del local) y encontró solo 9: son los que ya fallaron dos veces (marcas chicas, códigos internos de la caja que no son códigos de barras). Rinde poco seguir pidiéndole lo mismo.
- **Franja lateral de Jumbo:** muchas fotos se habían descartado por la franja de texto que la tienda pega a la derecha del producto. `datos/recortar-franja.cjs` busca la columna blanca entre producto y franja, recorta y renormaliza; si no hay corte limpio, no toca la foto. Claude revisó cada resultado: 41 recortadas, 37 aplicadas (rechazadas: una con marca de agua, una de marca dudosa y dos donde el corte mordió el envase). Con las 8 de Codex: **+45 fotos** (681 con foto, 623 pendientes).

### 2026-12-12: Relámpagos con cuenta regresiva y auditoría del panel (rama `fase-25-relampagos`)
- **Dueño:** cuenta regresiva en los Relámpagos y un lugar del panel para manejarlos. **Claude:** fecha de término real en la base (`sale_ends_at`); al vencer, el precio normal vuelve solo y queda auditado. Panel `/admin/relampagos`. Los 4 Relámpagos de la semana 1 quedaron con término a 7 días (calendario semanal), con `datos/relampagos-termino.mts`.
- **Dueño:** productos más grandes y «¿Qué necesitas hoy?» con más color, que ofrezca. **Claude:** letreros de color de marca con «Desde $X» real (el más barato con stock) y menos margen alrededor de las fotos.
- **Auditoría del panel** (agente, solo lectura): corregido: eliminar que fallaba → «Ocultar de la tienda»; «Duplicar»; producto nuevo oculto por omisión; afiche oculto en tabaquería; ruido en `app_errors`. Pendientes en `IDEAS.md` (n.º 13).

### 2026-12-11 (noche): portada nueva y el local de San Bernardo (rama `fase-24-portada`)
- **Dueño:** el local está en **Diego Rivera 3085 H, San Bernardo**. Claude lo cargó en «Datos de la tienda» y activó el retiro gratis (se apaga en `/admin/tienda`). Faltan teléfono o WhatsApp y horario: no se inventan.
- **Dueño:** la portada debe tener más productos, ofertas que atrapen y textos grandes, al nivel de laoferta.cl o mejor. Ver la regla 7 de `AGENTS.md`.
- **Claude, fondos de la portada (2026-12-12):** Codex generó 8 fondos sin productos, textos ni personas (`Barak-diseno/portada/`, encargo `encargo-portada.md`). Van en `src/assets/portada/` como WebP: relámpago (ofertas y creatina), espuma de agua (Aseo, que pasa a tono agua oscuro), menta (Botiquín) y kraft con cajas (el local); los 4 de pasillo, reducidos y ya desenfocados, detrás de cada pasillo con un velo de su color. Son dirección de arte, nunca foto de producto (AGENTS.md §4.3).
- **Dueño (aprobado):** Relámpagos de la semana 1 activos en la demo con `datos/relampagos.mts` (servicio `updateVariant`, auditado): Omo 3 L $3.990 → $3.090, Magistral 500 ml $2.500 → $1.890, Clorinda 1 kg $1.500 → $1.190, Sapolio WC $2.500 → $1.890. El «antes» es el precio vigente que tenían; todos sobre el margen mínimo (cálculo en `/datos/`). Sin fecha de término: se quitan a mano.
- **Claude, portada:**
  - Héroe en carrusel de afiches. Van primero los Relámpagos reales (con precio anterior verdadero y el rayo; hoy no hay ninguno). Siguen las dos estrellas que nombró el dueño (creatina Infor Pro Sport y Repelex Forte en spray), el pasillo nuevo de botiquín, el de aseo y el retiro en el local.
  - El rayo solo acompaña ofertas reales; sin ofertas, las estrellas dicen «Precio Barak».
  - Debajo: fila de destacados, cuatro colecciones con productos en abanico, los pasillos, una banda «Quiénes somos» con datos reales (productos, pasillos, regiones con despacho, retiro) y el mapa del local, recién llegados (solo con foto) y las 18 marcas con más productos con foto.
- **Claude:** los 6 destacados anteriores se reemplazaron por 14 productos con foto limpia, con la acción masiva del panel (queda en la auditoría).
- **Claude, corrección de publicidad:** la portada mostraba el pasillo Tabaquería entre los de Accesorios y sus marcas en «Marcas». Ahora las marcas salen de `listTopBrands(adIds)` y los pasillos filtran por `adIds` (prueba en `tests/storefront.test.ts`).
- **Claude, mapa:** Google Maps se carga recién cuando la persona toca «Ver el mapa»: Google no recibe nada antes y la página no se pone lenta. Por eso la CSP permite `frame-src https://www.google.com`.
- **Claude, fotos (tanda 4):** de 139 fotos, 100 aprobadas y aplicadas; 6 reemplazaron fotos propias del local. Hoy 636 de 1.304 publicados tienen foto.
- **Encargos nuevos para Antigravity:** `06-local-google-y-presencia.md` (ficha de Google del local y presencia local) y `07-precios-productos-estrella.md` (precios de la competencia de 45 productos estrella).
- **Codex:** fondos de escenario para el héroe y los pasillos, sin productos ni textos; las fotos de producto son siempre las reales.

### 2026-12-11: fotos por código de barras y limpieza del catálogo
- **Claude:** las farmacias y perfumerías chilenas que usan Shopify (y Farmacias Pehuén, con Odoo) permiten buscar un producto por su código de barras. `datos/fotos-shopify.mts` toma la foto solo si el código de la variante coincide exacto, y elige la imagen más grande entre las tiendas.
  - Primera tanda: 533 encontradas, 410 con tamaño suficiente, **335 aprobadas** en la revisión visual. La hicieron subagentes con hojas de 12 fotos a la vista (sin marca de agua, sin textos ni banners encima, un solo producto, fondo limpio).
  - Claude revisó una hoja completa y corrigió un error de la tienda de origen: tenía cruzadas las fotos del citrato de magnesio Massano de 30 y 60 cápsulas.
  - Se aplicaron 333; 6 reemplazaron fotos propias del local que estaban bajo el estándar.
- **Claude:** los programas que descargan fotos se identifican con un nombre genérico; no envían el nombre del negocio a sitios externos.
- **Claude:** productos repetidos. Solo 3 tenían el nombre idéntico: a la stevia Daily y a los pañales tutos Bambino se les agregó el dato que los distingue, y se ocultó la ficha de Gava del acondicionador Ballerina porque la caja lo vende más barato. Las 65 parejas de la caja con códigos inventados quedan en `datos/repetidos-para-revisar.md`: decide el dueño cuál queda y a qué precio.
- **Gava, segunda tanda:** 194 productos nuevos, 178 publicados. Unos 98 de bazar siguen en borrador, sin categoría (`IDEAS.md` #11).

### 2026-12-10 (tarde): catálogo de Droguería Gava
- **Dueño:** se agregan los productos de la lista de Droguería Gava que no son medicamentos.
  - **Grupos:** perfumería, insumos médicos, suplementos y línea natural, y tabaquería.
  - **Precio:** costo neto + el recargo que eligió el dueño + IVA, redondeado hacia arriba para que termine en 90. Cumple el margen mínimo de 20 % también pagando con Mercado Pago. El recargo exacto queda en `/datos/gava/`: este repositorio es público y con él se calcularía el costo de cada producto.
  - **Stock:** de demostración (10), igual que el resto.

  Claude avisó del riesgo legal de la tabaquería: la Ley del Tabaco prohíbe su publicidad y la venta a menores. Se publica, pero queda fuera de toda publicidad.
- **Dueño:** se permiten fotos de tiendas chilenas del producto exacto, con la fuente registrada. El dueño asume el riesgo de reclamo; si alguien reclama, la foto se retira.
- **Claude:** categoría raíz nueva «Botiquín y bienestar» (Primeros auxilios, Insumos médicos, Salud sexual, Suplementos y vitaminas, Línea natural y endulzantes) y «Accesorios › Tabaquería».
- **Claude:** las tiendas grandes (supermercados y cadenas de farmacias) no tienen una búsqueda pública por código de barras que sirva. Las fotos las busca Codex, primero por código de barras (ver 2026-12-11: sí funciona en farmacias y perfumerías con Shopify).
- **Proveedor:** la lista de Gava se guarda en `/datos/gava/`, con sus costos y el contacto del vendedor; nunca va al repositorio.
- **Claude:** la tabaquería no se publicita en la tienda.
  - Queda fuera de la portada, los Relámpagos, la vitrina flotante, los afiches y el feed de Google y Meta: `adIds` en `loadCategories`, con la lista `NO_ADS_SLUGS`.
  - Sigue visible en su pasillo, con la frase «Venta solo a mayores de 18 años.».
- **Claude:** Codex redactó las fichas de Gava (nombre claro, categoría, textos y contenido) y excluyó con criterio conservador: medicamentos, cremas con principio activo, hierbas de uso laxante o medicinal, preservativos con agente retardante o espermicida, vendas de yeso y medias antiembólicas.

  Los artículos de bazar (pilas, globos, hilos, guateros, aromatizantes, pegamento) quedan en borrador, porque no calzan en ninguna categoría; pregunta abierta al dueño (`IDEAS.md` #11).
- **Claude:** los nombres que Codex dejó en minúscula se corrigieron con el servicio del panel. Se unieron dos marcas duplicadas (Family Set → Familyset, Lacto Urea → Lactourea).
- **Claude:** **vitrina flotante** a la derecha (`Vitrina`).
  - Muestra 3 productos reales con foto y stock: primero los Relámpagos, si no, los destacados.
  - Solo aparece en pantallas de 1680 px o más y 720 px de alto, porque ahí cabe en el margen sin tapar el catálogo.
  - Se cierra por un día (cookie `vitrina`) y no aparece en carrito, checkout, pedido ni seguimiento.
- **Claude:** **afiches para redes** (`/admin/afiches/<sku>` y `datos/afiches.mts`), en 1080 × 1350.
  - Llevan la foto REAL del producto sobre la repisa, su precio vigente en el fleje y el logo. El «antes» solo aparece si el producto tiene un precio anterior real.
  - Codex genera los fondos de marca, sin productos ni texto; los productos no los dibuja una IA.
  - Las fuentes son instancias estáticas de Archivo (OFL), en `src/assets/fuentes/`.
- **Claude:** las 47 fotos propias del local están bajo el estándar (menos de 1200 px o no cuadradas). Entran en la búsqueda de fotos para reemplazarlas.

### 2026-12-10
- **44 fotos oficiales de marca publicadas** (Claude):
  - Codex buscó en los sitios oficiales de 447 productos y encontró 58 fotos descargables con resolución suficiente;
  - Codex las miró una a una y confirmó 44 (rechazó, por ejemplo, envases de 370 ml cuando vendemos 400 ml, banners y una foto borrosa);
  - registro en `docs/FOTOS.md`; 493 productos siguen sin foto (`docs/FOTOS_PENDIENTES.md`, con guía para fotografiar en el local).

  **Por qué no más:** las marcas publican pocas fotos y muchas en miniatura (Ballerina, de 300 a 500 px). Lo más rápido para el resto son las fotos propias.
- **Orden «Destacados» con foto primero** (Claude, idea chica): el catálogo mostraba primero envases dibujados. Con prueba en `tests/storefront.test.ts`. Pasan la revisión de tipos, las 249 pruebas y el build.
- **Textos de 545 productos** (Codex los redactó y Claude los validó con `datos/aplicar-textos.mts`):
  - frase corta, descripción con el beneficio primero, descripción para Google y contenido neto;
  - el contenido se tomó solo si el número aparece en el nombre: 382 de 545;
  - un filtro rechazó promesas que el envase no hace y datos comerciales (solo se permiten si están en el nombre).

  Quedaron 3 contenidos sin aplicar (`Barak-investigacion/catalogo-real/textos/revision.md`). El nombre «Elvive … 300 mg» probablemente es 300 ml; lo corrige el dueño en la caja. Aplicado con `updateProduct`/`updateVariant` (auditado); el formato «Unidad» pasó a «750 ml», «20 unidades», etc.
- **Márgenes y costos solo en `/datos/`** (Claude): el repositorio es público y, con el precio a la vista, el margen revela el costo. `docs/ESTRATEGIA_OFERTAS.md` explica el método y el detalle va en `/datos/ofertas-plan.csv`.
- **Comisión de Mercado Pago 4,99 % [SUPUESTO]** (Claude): es el peor caso, sin tabla oficial publicada. El dueño debe confirmarla en su cuenta.
- **Hallazgo:** 158 productos no dejan el 20 % pagando con Mercado Pago, 122 tampoco con transferencia y 24 se venden bajo el costo. No entran a ofertas hasta que el dueño decida su precio online.
- **Encargo de precios a Antigravity** (`docs/brief-antigravity.md`, copiado en `Barak-investigacion/encargos/04-precios-y-proveedores.md`):
  - cubre 77 productos: 24 bajo costo y 53 candidatos a Relámpago;
  - pide además los proveedores principales;
  - no lleva costos.
- **Fotos oficiales** (Claude): se decide por el dominio de la página de origen. Por ejemplo, clubsoftys.cl es la tienda del fabricante Softys y sirve, aunque sus imágenes estén en un CDN genérico. Cada foto se normaliza a 1:1, 1200 px, WebP y fondo blanco, y Codex revisa que muestre el producto exacto antes de asociarla.
- **Plan de 6 fases y roles** (dueño):
  - Claude planifica, programa y valida;
  - Antigravity investiga precios, proveedores principales, SEO y visibilidad;
  - ChatGPT/Codex hace el trabajo pesado de tokens.

  `AGENTS.md` es la fuente común y `CLAUDE.md` la importa.
- **Margen mínimo 20 %** (dueño), sobre el precio sin IVA y después de restar costo, comisión del medio de pago, despacho absorbido y publicidad. La fórmula está en `AGENTS.md` §4.
- **Público** (dueño): hogares del barrio, condominios, oficinas y pymes, almacenes y minimarkets, y todo Chile por redes.
- **Marca** (dueño): se mantiene «Destello Barak» (aprobada el 2026-12-09). El plan pedía 3 direcciones nuevas; el dueño prefirió profundizar la actual hacia precio + volumen + viralidad.
- **Fotos** (dueño):
  - se pueden usar las fotos oficiales publicadas por la marca o el fabricante, registrando la fuente;
  - nunca las de tiendas de terceros;
  - Unsplash y Pexels solo para banners.

  **Por qué:** es la práctica habitual de los revendedores, con riesgo bajo; si una marca reclama, la foto se reemplaza.
- **Búsqueda de fotos con Codex detenida** (Claude), tras 6 de 22 tandas.
  - **Resultado:** encontró 117 fotos, de las cuales 84 eran de tiendas (no permitidas) y 33 oficiales de marca, a un costo de 1,1 millones de tokens.
  - **Por qué:** con la regla nueva, buscar producto por producto es caro y la mayoría de lo que encuentra no sirve.
  - **Plan:** buscar por **marca** (el catálogo oficial de cada marca cubre muchos productos de una vez).
- **Auditoría del código del 2026-10-18** movida a `docs/qa/00-auditoria-repositorio-2026-10-18.md` (Claude), para que `docs/AUDITORIA.md` sea la auditoría del catálogo que pidió el dueño.
- **Resultados de Antigravity** (Claude): se guardan en `C:/Users/csoto/Documents/Barak-investigacion/` y no en `data/` dentro del repositorio.
  - **Por qué:** Antigravity no debe escribir en el código, y los resultados pueden convivir con datos sensibles como los costos.
- **Catálogo real cargado** (dueño lo pidió; Claude ejecutó). Fuente: exportación de productos de la caja del 2026-12-10 (guardada en `/datos/`), y no la tabla `tableconvert.md`, que traía 800 códigos dañados por Excel en notación científica.
  - **Clasificación:** Codex clasificó los 978 productos: 571 entran y 407 quedan fuera (271 medicamentos, 77 suplementos, 13 alimentos y bebidas, y 46 artículos médicos u otros). Claude revisó los casos límite.
  - **Carga:**
    - 558 productos nuevos y 95 marcas;
    - 12 productos antiguos pasados a su código y precio real;
    - 8 duplicados fusionados: la foto propia pasó al producto de la caja y el antiguo quedó oculto.
  - **Respaldo previo:** `/datos/respaldo-antes-catalogo-real-2026-12-10.dump`.
- **Stock de demostración** (dueño): 10 unidades ficticias en 534 productos que la caja dejó sin stock. Se registró como ajuste con el motivo «Stock de demostración (ficticio)». **Debe reemplazarse por el stock real antes de vender.**
- **Repetidos en la caja** (Claude): de un mismo producto con dos códigos se publica solo uno; el otro queda en borrador (8 casos). La Aquafresh 158 g con código interno y precio de $990 se excluyó por estar duplicada.
