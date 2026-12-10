# Bitácora de Distribuidora Barak

Decisiones (qué, quién y por qué) y lista de tareas vigente. Lo más nuevo va arriba. Quien retome el trabajo empieza leyendo esta página y `AGENTS.md`.

## Tareas

Plan de 6 fases pedido por el dueño el 2026-12-10 (rama `fase-22-catalogo-y-ofertas`).

| Fase | Estado | Qué falta |
|---|---|---|
| 0. Fuente única de verdad | ✅ | — |
| 1. Auditoría | ✅ | Se regenera tras cada corrección (`datos/auditoria.mts`) |
| 2. Corrección del catálogo | 🟡 | Hecho: textos de 545 productos, contenido neto de 382 y 44 fotos oficiales. Falta: fotos propias de 493 productos (`FOTOS_PENDIENTES.md`), etiquetas en la tienda (`IDEAS.md` #1) y las 51 fotos propias bajo 1200 px |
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
