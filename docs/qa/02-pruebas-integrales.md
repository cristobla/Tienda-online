# Etapa 2 — Pruebas integrales de pedidos, datos, permisos y errores

Fecha: 2026-10-19. Continúa [`01-revision-funcional.md`](01-revision-funcional.md) (funciones F-xxx, problemas B-xxx).

## 1. Revisión evaluada

| | |
|---|---|
| Rama | `fase-18-pruebas`, sobre `fase-17-revision` (etapa 1, PR #22) → #21 → #20 → `main` (`65b3287`) |
| Cambios de esta etapa | `tests/reconciliation.test.ts` (nuevo); `src/components/admin/form.tsx` (`Radio`); `src/app/(store)/checkout/page.tsx` (B-006); este informe |
| Validación final | Sobre esta misma revisión: `npm run typecheck` OK · `npm test` **24 archivos, 246 pruebas** OK · `npm run build` OK · recorrido E2E repetido después de la corrección |

## 2. Entorno (real vs simulado)

| Elemento | Qué se usó | ¿Real? |
|---|---|---|
| Persistencia, transacciones, bloqueos, concurrencia | PostgreSQL 16 (`tienda_test` para Vitest, `tienda_qa` para E2E) con los servicios reales | **Real** (sin mocks de inventario ni de base) |
| Interfaz | Build de producción (`next start`) en `:3002` contra `tienda_qa`; navegador del panel de Claude (Chromium) en 390 × 844 y en escritorio | Real (Chromium emulado; **sin Safari ni dispositivo real**) |
| Transferencia | Datos de ejemplo rotulados (solo local/test); confirmación por `confirmTransfer` | Real en código; los datos bancarios son de ejemplo |
| Pasarela | Pasarela simulada (`simulado`), estado en memoria del proceso | **Simulada** |
| Mercado Pago | API simulada con la forma documentada (`tests/mercadopago.test.ts`) | **Simulada: el proveedor real no fue validado** (falta sandbox) |
| Correos | Cola `email_outbox` y envío a la consola (local/test) | Simulado (sin Resend) |
| Demo `tienda` (`:3001`) | Solo lecturas | No se modificó |

Las pruebas son repetibles y no dependen del orden: cada prueba de Vitest vacía su base (`resetDb`), y los E2E usan clientes y emails sintéticos distintos (`qa.compradorN@qa.test`).

## 3. Reglas probadas (resumen de la etapa 1, §6)

Montos enteros CLP con IVA; total recalculado en el servidor y comparado con `expectedTotal`; reserva todo o nada al crear el pedido; solo `applyResult` / `confirmTransfer` marcan pagado; nunca se retrocede desde PAID; venta = consumo de la reserva en el mismo UPDATE; reversas solo con `restock`; transiciones según `TRANSITIONS`; un uso de cupón = un pedido no cancelado.

**Decisiones pendientes que no se probaron como regla** (se registran):
- **D-1:** un pedido vencido que se recupera con un pago tardío **no revalida el cupón** (shortcut documentado).
- **D-2:** plazo de pago de transferencias de 30 min (B-004).

## 4. Matriz de casos T-xxx

Resultado: ✅ aprobado · ❌ falló y se corrigió · ⛔ bloqueado · — no aplica. «Evidencia» = prueba automática (archivo › caso) o ejecución E2E.

### A. Pedidos normales
| T | Caso | F / B | Esperado | Resultado | Evidencia |
|---|---|---|---|---|---|
| T-101 | Un producto, transferencia, despacho, en escritorio | F-008…F-013 | Pedido pendiente, total = productos + despacho, instrucciones rotuladas, plazo | ✅ | E2E: ORD-001003, $13.670 = $10.680 + $2.990 |
| T-102 | Varios productos y unidades, pagado, preparado, despachado, entregado | F-041/F-042 | Estados en orden, una venta por línea, correos «recibido», «pagado» y «despachado» | ✅ | `reconciliation › día mixto` (O1) |
| T-103 | Con cupón 10 % | F-011/F-046 | Descuento hacia abajo sobre productos; total del servidor | ✅ | `reconciliation` (O1), `promotions › el pedido guarda descuento…` |
| T-104 | Retiro en el local | F-010 | Sin dirección ni costo; solo si el local lo ofrece | ✅ | `checkout › sin dirección ni costo…` |
| T-105 | Compra en celular con pasarela | F-012/F-013 | Pedido → «Ir a pagar» → aprobar → «Pagado», una venta, reserva consumida | ✅ | E2E 390 px: ORD-001004 $6.980; en la base: `SALE −1`, reserva `CONSUMED`, intento `PAID` |
| T-106 | Comprobante y seguimiento | F-013/F-015 | Número + email del mismo pedido; email ajeno → no encontrado | ✅ | E2E + `storefront › normaliza el número…` |
| T-107 | Cliente registrado | — | — | — no aplica | No hay cuentas de cliente (F-016) |

### B. Validaciones y cambios durante la compra
| T | Caso | Esperado | Resultado | Evidencia |
|---|---|---|---|---|
| T-111 | Campos obligatorios, email, teléfono, RUT y comuna inválidos | Error por campo; datos conservados; foco en el primer error | ✅ | `checkout › valida el formulario…`; E2E en 390 px (etapa 16) |
| T-112 | Cantidad 0, −1, 1,5, «abc», vacía, 100 | Rechazadas | ✅ | `orders › valida cantidades…` |
| T-113 | Más que el stock (descontando lo reservado) o > 99 | Rechazado | ✅ | `orders › stock insuficiente…` |
| T-114 | Producto despublicado o en categoría oculta en el carrito | Línea marcada; pedido no se crea | ✅ | `orders › marca las líneas…`, `producto retirado…` |
| T-115 | Precio, tarifa o stock cambiados entre carrito y confirmación | No se crea; carrito intacto | ✅ | `orders › precio modificado…`, `checkout › si la tarifa cambia…` |
| T-116 | Cupón vencido, inactivo, bajo el mínimo, sin usos, ya usado por el email; total $0 | Rechazo con mensaje | ✅ | `promotions › vigencia, mínimo…`, `…deja el total en $0…` |
| T-117 | Comuna sin despacho | No se crea | ✅ | `checkout › comuna sin despacho…` |
| T-118 | Carrito vacío o inexistente | No se crea | ✅ | `orders › producto retirado, carrito vacío…` |
| T-119 | **Total manipulado en el navegador** (`expectedTotal` = 100) | No se crea; aviso «El total cambió»; datos y medio de pago conservados | ❌ → ✅ | E2E 390 px. Fallo **B-006**: el medio de pago volvía al primero. Corregido y repetido |
| T-120 | Total manipulado por servicio | Sin pedido, reserva ni intento | ✅ | `payments › un total manipulado no crea…` |

### C. Ciclo de vida, pagos e inventario
| T | Caso | Esperado | Resultado | Evidencia |
|---|---|---|---|---|
| T-201 | Día mixto: pagado/entregado, cancelado, vencido, anulado con reposición, devuelto sin reposición, pendiente | Estados finales correctos | ✅ | `reconciliation › día mixto` |
| T-202 | Totales del pedido | total = Σ líneas − descuento + despacho | ✅ | ídem |
| T-203 | Stock | físico = Σ movimientos; reservado = Σ reservas activas; nunca negativo | ✅ | ídem (a: 8 / 1; b: 3 / 0) |
| T-204 | Movimientos | una venta por línea pagada; reversa solo con reposición | ✅ | ídem |
| T-205 | Reservas | consumida / liberada / vigente, sin dobles | ✅ | ídem |
| T-206 | Reporte | ventas = pagados del día (aunque se anulen después); anulados aparte; neto de anulaciones = O1 | ✅ | ídem |
| T-207 | Repetir operaciones terminadas | segunda confirmación rechazada («ya fue registrado»); transición inválida rechazada; una sola venta | ✅ | `reconciliation › repetir operaciones…` |
| T-208 | Vencimiento y cancelación liberan una vez | — | ✅ | `orders › cancelar y vencer a la vez…`, `inventory › liberar dos veces…` |
| T-209 | Reembolso con y sin reposición; por API, manual (transferencia) y sin respuesta | — | ✅ | `refunds › *` |
| T-210 | Reembolsos parciales | — | — no aplica | No existen (solo reembolso total) |

### D. Repeticiones, concurrencia y fallos
| T | Caso | Resultado | Evidencia |
|---|---|---|---|
| T-301 | Doble envío del checkout | ✅ un pedido, una reserva, un intento | `payments › doble envío…`, `orders › doble envío…` |
| T-302 | Dos clientes y la última unidad | ✅ un pedido; el otro sin rastros | `orders › última unidad…`, `inventory › stock 1…` |
| T-303 | Último uso de un cupón a la vez | ✅ solo uno | `promotions › dos pedidos a la vez…` |
| T-304 | Confirmación y vencimiento simultáneos | ✅ nunca consumir y liberar la misma reserva | `payments › confirmación y vencimiento…` |
| T-305 | Doble confirmación de transferencia (mismo formulario y dos administradores) | ✅ una venta | `payments › doble clic…` |
| T-306 | Evento de pago repetido o fuera de orden | ✅ un efecto; no retrocede | `payments › webhook duplicado…`; E2E: 3 retornos → 1 venta |
| T-307 | Timeout del proveedor y reintento | ✅ incierto, se resuelve una vez | `payments › timeout…` |
| T-308 | Fallo de persistencia a mitad | ✅ rollback completo | `payments › rollback técnico…`, `orders › si la reserva falla…`, `import › rollback real…` |
| T-309 | Fallo de correo tras crear el pedido | ✅ el pedido queda; reintento hasta 5 veces; sin duplicar | `launch › si el proveedor falla…`, `…dos envíos simultáneos…` |
| T-310 | Pago tardío con la reserva vencida o sin stock | ✅ recupera o queda en revisión, sin sobreventa | `payments › pago tardío…` |
| T-311 | Recarga, atrás/adelante, volver al comprobante | ✅ | E2E (etapas 15–16): estado reconstruido desde la URL; el comprobante es una página estable |

### E. Pasarelas y eventos
| T | Caso | Resultado | Evidencia |
|---|---|---|---|
| T-401 | Pasarelas no habilitadas no se ofrecen | ✅ | E2E: checkout muestra transferencia + simulado; `payments › se ofrecen solo…` |
| T-402 | **El retorno del navegador no basta** | ✅ | E2E: `GET /api/payments/simulado/return?…&status=approved` sin aprobar → sigue pendiente; token falso → 400 |
| T-403 | Firma, pertenencia, monto, moneda y ambiente (Mercado Pago) | ✅ con simulación | `mercadopago › *` (**proveedor real no validado**) |
| T-404 | Devuelto o contracargado después de pagado | ✅ queda en revisión | `payments › un pago confirmado que el proveedor informa devuelto…` |
| T-405 | Webpay / Khipu | — no aplica | No implementados |

### F. Panel y permisos
| T | Caso | Resultado | Evidencia |
|---|---|---|---|
| T-501 | Matriz rol × página (anónimo y 4 roles) | ✅ | Etapa 1 §3 (sesiones reales, contenido restringido no enviado) |
| T-502 | Acciones del servidor exigen permiso (no solo ocultar botones) | ✅ | `orders › ventas gestiona pedidos…`, `refunds › permisos…`, `payments › solo con el permiso específico…`, `inventory › solo bodega…`, `import › solo quien edita…` |
| T-503 | CSV sin sesión → 403; Bodega no descarga pedidos | ✅ | Etapa 1 (curl) |
| T-504 | Pedido ajeno: el comprobante exige el UUID secreto; seguimiento con número + email | ✅ | E2E + `storefront`; UUID inexistente → 404 |
| T-505 | Importar Excel: filas inválidas, códigos como texto, duplicados, reimportación sin pisar ni duplicar stock | ✅ | `import › *` |
| T-506 | Ajuste de inventario y su historial | ✅ | `inventory › *` |
| T-507 | Cupones y despacho del panel con efecto en el checkout | ✅ | `promotions`, `checkout › se guardan desde el formulario del panel…` |
| T-508 | **Acciones del panel por la interfaz** (confirmar transferencia, estados, reembolso) | ⛔ bloqueado | El clasificador de permisos impidió usar la contraseña de QA en el navegador. Cubiertas por servicios (T-102, T-201, T-209) |
| T-509 | Subidas inválidas de imágenes | ✅ | `photos › *` (tamaño, formato, metadatos) |

## 5. Problemas

| ID | Sev. | Estado | Detalle |
|---|---|---|---|
| B-001 | Media | Corregido (etapa 1) | «Mi cuenta» sin salida |
| B-002 | Baja | Corregido (etapa 1) | Nota contradictoria sobre Mercado Pago |
| B-003 | Baja | Pendiente | Fecha con año de 2 dígitos |
| B-004 | Media | Pendiente (decisión) | Plazo de 30 min para transferencias |
| B-005 | Muy baja | Pendiente | Permiso `customers:write` sin uso |
| **B-006** | **Media** | **Corregido** | **Reproducción:** checkout → elegir «Pago simulado» → el servidor rechaza (p. ej. total cambiado) → el formulario vuelve con «Transferencia» marcada. **Causa:** el formulario se vuelve a montar con lo enviado (`state.values`), pero los radios usaban `defaultChecked={i === 0}`. **Impacto:** el cliente podía confirmar con otro medio de pago sin notarlo. **Arreglo:** componente `Radio` en `form.tsx`, que respeta lo enviado como los demás campos. **Verificación:** T-119 repetido: el medio se conserva, el total vuelve al real y el foco va al aviso. Sin prueba automática: Vitest no tiene DOM en este repositorio; se verificó en el navegador |

No se rebajó ninguna aserción ni se desactivó ninguna prueba. Las dos fallas de la prueba nueva fueron errores de la propia prueba: orden de números negativos como texto y tipos.

## 6. Reconciliación de los datos sintéticos de QA (`tienda_qa`)

| Pedido | Medio | Total | Estado | Venta | Reserva | Eventos | Correos |
|---|---|---|---|---|---|---|---|
| ORD-001003 | Transferencia | $13.670 | Pendiente de pago | — | activa | — | recibido |
| ORD-001004 | Simulado | $6.980 | Pagado | `SALE −1` (una) | `CONSUMED` | 3 retornos `PROCESSED` (2 provocados) → 1 efecto | recibido `SKIPPED` (ya no correspondía), pagado `SENT` (consola) |

Más los 3 pedidos del seed. En Vitest la reconciliación completa la hace T-201…T-206 en cada corrida.

## 7. Comandos

```bash
npm run typecheck
npm test                                   # 24 archivos, 246 pruebas (usa tienda_test)
npx vitest run tests/reconciliation.test.ts
npm run build
# E2E: preparar tienda_qa como en 01-revision-funcional.md §2 y abrir http://localhost:3002
```

## 8. Limpieza

- **Se conserva** la base `tienda_qa` como fixture reproducible: datos sintéticos, cuentas de QA y pedidos ORD-001003/1004. Para borrarla:

  ```bash
  docker exec tienda-online-db-1 sh -c 'psql -U "$POSTGRES_USER" -d postgres -c "drop database tienda_qa"'
  ```
- Se borró el archivo temporal con los tokens de sesión de QA; las sesiones vencen en 1 día.
- `.env.qa` (ignorado por git) contiene las credenciales de prueba; borrarlo junto con la base.
- La base `tienda` de la demo no se tocó.

## 9. Pendientes

| Tipo | Pendiente |
|---|---|
| Técnico | B-003, B-005; prueba automática de interfaz (no hay Playwright ni DOM en Vitest; agregar E2E automatizados es una decisión de herramientas) |
| Bloqueado en esta sesión | T-508: acciones del panel por la interfaz (requiere ingresar con la cuenta de QA; se puede hacer a mano con `.env.qa`) |
| Integración | Mercado Pago en sandbox real (docs/PAGOS.md §10); Resend; Webpay y Khipu no implementados |
| Comercial | D-1 (cupón en pedidos recuperados), D-2 / B-004 (plazo de transferencia), datos bancarios, textos legales, cuentas de cliente |

## 10. Evaluación

**Lista con limitaciones para completar la configuración.** Las invariantes de dinero, stock, reservas, idempotencia y concurrencia se probaron sobre PostgreSQL real y cuadran (§4 C–D). La compra funciona de punta a punta por la interfaz en escritorio y celular. El único defecto encontrado (B-006) se corrigió y se repitió.

Limitaciones: Mercado Pago solo con simulación, sin acciones del panel por la interfaz (T-508), solo Chromium emulado y los pendientes comerciales. Esto no autoriza la venta real, ni promete ausencia de errores.
