# Estrategia de ofertas (Fase 4, borrador del 2026-12-10)

**Objetivo:** ofertas que se noten («Relámpagos») y que nunca dejen menos del **20 % de margen** (`AGENTS.md` §4).

**Dónde está el detalle:** la planilla con costo, margen, precio mínimo y ventas de equilibrio de cada producto es **privada**: `/datos/ofertas-plan.csv`, que se abre en Excel y se regenera con `npx tsx datos/ofertas.mts`. Este documento no muestra márgenes por producto porque el repositorio es público y, con el precio a la vista, el margen revela el costo.

**Estado:** se calculó con el costo real de la caja. Falta la comparación con la competencia, que está encargada a Antigravity (`docs/brief-antigravity.md`). Cuando llegue, se confirma que cada Relámpago sea de verdad más barato que el mercado y se ajusta el calendario.

## 1. Cómo se calcula
```
margen = (precio ÷ 1,19 − costo neto − comisión del medio de pago − despacho absorbido − publicidad) ÷ (precio ÷ 1,19)
precio mínimo (20 % pagando con Mercado Pago) = 1,19 × costo ÷ (0,80 − 1,19 × comisión)
```

**Supuestos (cámbialos al inicio de `datos/ofertas.mts`):**
- **Comisión de Mercado Pago: 4,99 % [SUPUESTO].** Es el peor caso, el de tarjeta de crédito, según un comparador; no es la tabla oficial, que no encontré publicada. El IVA de la comisión se recupera como crédito fiscal. **Confirmar la tasa real en tu cuenta de Mercado Pago.** La transferencia no cobra comisión, así que su margen siempre es mayor.
- **Despacho absorbido por producto: $0.** El despacho gratis se controla por pedido con el monto mínimo (§4), no por producto.
- **Publicidad: $10.000 por Relámpago [SUPUESTO].** Con ese monto se calcula cuántas unidades hay que vender para cubrirla (columna `ventas_para_cubrir_pauta`).
- **Precio Relámpago:**
  - termina en 90 (por ejemplo, $3.090);
  - es el más bajo que respeta el 20 %, sin pasar de 25 % de descuento;
  - si el descuento queda bajo 15 %, no se ofrece, porque no se nota.

## 2. Qué dice el cálculo (557 productos con costo)
| Rol | Productos | Uso |
|---|---|---|
| **Gancho** | 211 | Aguantan entre 15 y 25 % de descuento manteniendo el 20 %. Se eligen 4 por semana, de marcas conocidas y compra frecuente, para atraer visitas |
| **Estrella** | 17 | Margen alto (35 % o más), aunque no admiten un descuento atractivo. Se venden a precio normal y se empujan con contenido |
| **Complemento** | 15 | Productos bajo $1.000 que suben el carrito (bálsamos, pastillas de cloro, jabón en barra). Sirven para packs y para llegar al despacho gratis |
| **Estable** | 156 | Margen suficiente, pero sin espacio para oferta |
| **Revisar precio** | **158** | **Quedan bajo el 20 % si el cliente paga con Mercado Pago, sin descuento**. De ellos, 122 quedan bajo el 20 % incluso con transferencia y 24 se venden bajo el costo |

**Alertas:**
1. **Los 158 «revisar precio» no pueden entrar en ninguna oferta.** Antes de lanzar, el dueño decide si la tienda online los vende más caros que el local (por ejemplo, al precio mínimo del 20 %) o si se mantienen al precio del local con menos margen. Las fuentes de las dudas pueden ser un costo mal cargado en la caja o un precio desactualizado.
2. **Los cupones aplican a todo el carrito.** 259 de los 557 productos no aguantan ni un 10 % de descuento. Un cupón general del 10 % puede dejar pedidos bajo el 20 %. Mientras la tienda no permita cupones por producto o por categoría (ver `docs/IDEAS.md`):
   - usar solo cupones de **monto fijo** con mínimo alto (por ejemplo, $2.000 de descuento sobre $25.000);
   - revisar el margen del pedido antes de despacharlo.

## 3. Mecánicas
| Mecánica | Productos que la aguantan | ¿La tienda la soporta hoy? |
|---|---|---|
| **Relámpago semanal** (precio anterior real tachado) | 211 | Sí: se carga «precio anterior» en el formato y aparece en `/ofertas`, en la portada y en el menú |
| **Despacho gratis desde un monto** | Todos (se calcula por pedido) | Sí: `/admin/promociones` |
| **Exclusivo seguidores** (código publicado en redes) | Solo cupón de monto fijo con mínimo (ver alerta 2) | Sí, con ese límite |
| **Oferta de lanzamiento** | Los ganchos de la semana 1 | Sí (Relámpago) |
| **3×2** | 164 | **No.** Falta la mecánica «lleva N paga M» (`IDEAS.md`) |
| **2.° al 50 %** | 203 | **No** (misma mejora) |
| **Packs** («Kit limpieza fin de año») | Se arman con ganchos y complementos | **No.** Falta el producto compuesto que descuente el stock de cada componente (`IDEAS.md`) |
| **Precio por volumen** (1, 6 o caja) | Por definir con los proveedores (Antigravity, tarea B) | **No** (`IDEAS.md`) |

## 4. Despacho gratis
- **Referencia del mercado:** Outlet de Aseo da despacho gratis en Santiago desde $30.000 (investigación de Antigravity, `Barak-investigacion/resultados/01-competencia-y-precios.md`).
- **Propuesta:** despacho gratis desde **$25.000** en la Región Metropolitana **[SUPUESTO]**, sujeto a cambio. Se confirma cuando esté el costo real del despacho por pedido: `[COMPLETAR: costo promedio de un despacho en Santiago]`. Regla: el margen promedio de un pedido de $25.000 tiene que cubrir ese costo y seguir sobre el 20 %.
- **Retiro en el local:** gratis siempre. Hay que activarlo con la dirección en `/admin/tienda`.

## 5. Calendario de 30 días (desde el día de lanzamiento)
Cada Relámpago dura una semana (de lunes a domingo); el precio anterior es el precio real del local. **Los precios Relámpago están en `/datos/calendario-ofertas.md` (privado):** un precio calculado al 20 % exacto permite deducir el costo. Todos quedan con margen ≥ 20 % pagando con Mercado Pago.

| Semana | Tema y por qué | Relámpagos | Contenido en redes |
|---|---|---|---|
| 1 | **«La casa brilla»** — lanzamiento y limpieza de fin de año; aseo del hogar es la compra más frecuente de hogares y condominios | Detergente Omo 3 L · Lavalozas Magistral 500 ml · Cloro Clorinda 1 kg · Limpiador de inodoro Sapolio WC | Presentación de Barak («precio de distribuidora, cariño de barrio»), recorrido por el local, guía «¿Cuánto cloro usar?» |
| 2 | **«Verano sin bichos»** — calor, insectos y desodorante | Insecticida Killer mata todo insecto 233 g · Axe Apollo · Nivea Men Black & White · Speed Stick Clinical Complete 50 g | Video corto «Qué insecticida para qué bicho», guía «Qué productos nunca mezclar» |
| 3 | **«Familia y guagua»** — ticket alto y compra repetida | Pañales Pampers talla M y talla G 20 unidades · Detergente Ariel 1,8 L · Suavizante Downy 450 ml | Comparación de precio por unidad o por litro, «Lo que compra una familia en un mes» |
| 4 | **«Lujo a precio de barrio»** — marcas de farmacia o supermercado premium, el gancho para redes de todo Chile | Shampoo Herbal Essences 865 ml · Crema corporal Dove 400 ml · Enjuague Listerine Cool Mint 1 L · Apósitos Para Ti XG 20 unidades | «¿Cuánto cuesta en el súper y cuánto en Barak?». Solo con precios de la competencia verificados por Antigravity, con su fuente y fecha |

**Antes de publicar cada semana:**
1. Antigravity confirma que el Relámpago está bajo el precio de al menos 2 competidores. Si no lo está, se cambia el producto por otro gancho de la misma categoría.
2. Hay stock real suficiente (no de demostración).
3. Se carga el precio anterior real y la fecha de término se publica en el contenido.
4. Se revisa en el celular cómo se ve en `/ofertas`.

## 6. Qué falta para lanzar las ofertas
- Precios de la competencia (Antigravity) y su validación.
- Tasa real de Mercado Pago y costo real del despacho.
- La decisión del dueño sobre los 158 productos con margen insuficiente.
- Stock real en lugar del de demostración.
