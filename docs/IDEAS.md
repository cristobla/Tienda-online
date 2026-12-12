# Ideas grandes (esperan el OK del dueño)

Cada idea sirve a la misión (`AGENTS.md` §1) y necesita trabajo de código o una decisión del negocio. Las chicas se hacen directo y se anotan en `docs/BITACORA.md`. Impacto y esfuerzo son estimaciones **[SUPUESTO]**.

| # | Idea | Para quién | Impacto | Esfuerzo | Depende de |
|---|---|---|---|---|---|
| 1 | **Etiquetas comerciales en la tienda** (`pack`, `por-mayor`, `formato-familiar`, `nuevo`, `viral`, `relampago`, `exclusivo-seguidores`): filtro en el catálogo, página por etiqueta y sello en la tarjeta. `nuevo`, `relampago` y `formato-familiar` se calculan solos; el resto se marca en el panel | Todos; condominios y almacenes encuentran sus formatos | Alto | Medio (migración + catálogo + panel) | — |
| 2 | **Cupones por categoría o producto** (hoy aplican a todo el carrito) | Margen: 259 productos no aguantan ni un cupón del 10 % | Alto | Medio | — |
| 3 | **Fecha de término en los Relámpagos** con cuenta regresiva real; al vencer, vuelve solo el precio normal | Hogares y redes (urgencia verdadera) | Medio | Bajo-medio (migración + job) | — |
| 4 | **Packs** (producto compuesto que descuenta stock de cada componente): «Kit limpieza fin de año», «Pack guagua» | Hogares, redes | Alto | Medio-alto (inventario) | 1 |
| 5 | **Lleva N paga M / 2.° al 50 %** por producto | Hogares | Medio | Medio (reglas en el carrito y en el pedido) | — |
| 6 | **Precio por volumen** (1, 6 o caja) y página «Empresas y condominios» con cotización en PDF | Condominios, oficinas, almacenes | Alto | Alto | Proveedores (Antigravity, tarea B) |
| 7 | **Sincronizar el stock desde la caja**: subir la exportación diaria y que la tienda ajuste el stock con su historial | Todos (sin esto no se puede vender de verdad) | Muy alto | Medio (el importador ya existe; falta el modo «solo stock») | Exportación con stock correcto |
| 8 | **Guías de limpieza en `/guias`**: las 5 que redactó Codex, con fuentes oficiales y enlace a los productos | Google y redes | Medio | Bajo-medio | Revisión de las 4 guías pendientes |
| 9 | **«Repetir mi pedido»** desde el comprobante o el correo | Hogares y oficinas (compra recurrente) | Medio | Bajo | — |
| 10 | **Precio por unidad en packs y pañales** («$140 c/u») | Hogares | Bajo-medio | Bajo (se apoya en el contenido neto) | Contenido neto cargado (Fase 2) |
| 11 | **Pasillo «Bazar»** para los artículos de Gava que hoy quedan en borrador: pilas Duracell y Panasonic, aromatizantes Air Wick, guateros, hilos, globos y pegamento | Almacenes y hogares (compra de paso) | Medio | Bajo (categoría nueva + publicar) | OK del dueño: ¿entra en la misión «higiene, aseo y accesorios»? |
| 12 | **Portada editable desde el panel:** elegir los productos estrella, su texto y el orden del carrusel sin tocar código (hoy están fijos en `src/app/(store)/page.tsx`) | Todos; el dueño cambia la portada cada semana con los Relámpagos | Medio | Medio (tabla nueva + página del panel) | — |

## 13. Pendientes de la auditoría del panel (2026-12-12)
- Ficha de producto de solo lectura para Ventas y Bodega (hoy exige `catalog:write`; el aviso «Reponer pronto» los manda ahí).
- Desmarcar las casillas tras una acción masiva; filtro «sin foto» y «oculto/borrador» en el listado.
- Ingreso de mercadería en lote (CSV «SKU; cantidad» → `adjustStock` PURCHASE) para recibir una factura de proveedor.
- Edición rápida de precio en el listado; vista previa de un borrador; ordenar fotos arrastrando.
- Tienda: «Boleta o factura» en el checkout (razón social, giro), «Volver a pedir» desde el comprobante, sugerencias al buscar, precio por cantidad y packs por mayor.

## Integraciones posibles (2026-12-11)

Estado: ✅ hecho · 🟡 listo en el código, falta un dato o una cuenta del dueño · ⏳ por hacer.

| Integración | Para qué | Estado |
|---|---|---|
| Google Maps en la portada | Que se vea dónde está el local; se carga al tocarlo | ✅ |
| Perfil de Empresa de Google | Ficha en Maps y en el buscador con número, horario, fotos, reseñas y enlace a la web | ⏳ La crea el dueño (Google la verifica); Antigravity prepara textos y pasos (encargo 06) |
| Search Console y sitemap | Que Google indexe las 1.300 fichas | 🟡 Necesita la tienda publicada con dominio |
| Merchant Center (Google Shopping) | Productos con precio en Google, gratis | 🟡 El feed ya existe (`/feed/productos.xml`); falta dominio |
| Google Analytics 4 | Visitas, ventas y de dónde llegan | 🟡 Falta `GA_ID`; respeta el aviso de cookies |
| Píxel y catálogo de Meta (Facebook e Instagram) | Publicidad y etiquetas de compra en Instagram | 🟡 Falta `META_PIXEL_ID`; el mismo feed sirve de catálogo |
| WhatsApp Business | Botón fijo, consultas por producto y catálogo de WhatsApp | 🟡 El botón ya existe; falta el número en `/admin/tienda` |
| Mercado Pago | Tarjetas y transferencia en línea | 🟡 Espera la validación de la cuenta y el token de prueba |
| Webpay (Transbank) o Khipu | Otros medios de pago chilenos | ⏳ |
| Boleta y factura electrónica (SII) | Emitir el documento de cada venta (proveedores como Bsale, OpenFactura o LibreDTE) | ⏳ Elegir proveedor; algunos traen caja y stock |
| Couriers (Shipit, Envíame, Blue Express, Chilexpress, Starken) | Cotizar el despacho real y emitir etiquetas | ⏳ Hoy las tarifas son fijas por región |
| PedidosYa, Rappi y Uber Eats | Vender el local por delivery en San Bernardo | ⏳ Cuenta comercial del dueño |
| Mercado Libre | Otro canal de venta con el mismo catálogo | ⏳ Exige stock real sincronizado (#7) |
| Correo de marketing (Brevo o Mailchimp) | Boletín con los Relámpagos de la semana | ⏳ Los correos de pedidos ya existen (Resend) |
| Reseñas de Google | Pedir la reseña al entregar el pedido | 🟡 Falta el enlace «Pedir reseñas» del Perfil de Empresa |
| Fotos del local | Galería en la portada y en Contacto para que se vea real | ⏳ Las toma el dueño |

