/**
 * QA etapa 2 (docs/qa/02-pruebas-integrales.md): ciclo de vida completo y reconciliación.
 * Mezcla pedidos pagados, entregados, cancelados, vencidos, reembolsados (con y sin reposición) y pendientes, y
 * después comprueba que stock, reservas, movimientos, pedidos, cupones, correos y reporte cuadran entre sí.
 * Usa los servicios reales sobre PostgreSQL (sin mocks de inventario ni de persistencia).
 */
import { randomUUID } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import * as s from "@/db/schema";
import { addToCart, getCart } from "@/modules/cart";
import { changeOrderStatus, expireOrders } from "@/modules/orders";
import { confirmTransfer, placeOrder, receiveProviderInput, refundOrder, simulator, transferConfirmationSchema } from "@/modules/payments";
import { couponSchema, saveCoupon } from "@/modules/promotions";
import { chileDate, salesSummary } from "@/modules/reports";
import { makeCommune, makeVariant, resetDb } from "./helpers";

let adminId: string;
let communeId: number;
const SHIPPING = 2990;

beforeEach(async () => {
  await resetDb();
  const [u] = await db.insert(s.users).values({ email: "admin@test.cl", passwordHash: "x", role: "ADMIN" }).returning();
  adminId = u!.id;
  communeId = (await makeCommune("R13", SHIPPING)).communeId;
});

let n = 0;
/** Pedido real: carrito → placeOrder con el total que el cliente vio (subtotal − cupón + despacho). */
async function order(lines: [string, number][], provider: string, coupon?: { code: string; percent: number }) {
  let cart: string | null = null;
  for (const [variantId, quantity] of lines) cart = await addToCart(cart, { variantId, quantity });
  const { subtotal } = await getCart(cart!);
  const discount = coupon ? Math.floor((subtotal * coupon.percent) / 100) : 0;
  return placeOrder(
    cart!,
    {
      email: `cliente${++n}@test.cl`,
      firstName: "Ana",
      lastName: "Pérez",
      phone: "+56912345678",
      rut: null,
      communeId,
      street: "Calle",
      number: "1",
      apartment: null,
      notes: null,
      couponCode: coupon?.code ?? null,
      expectedTotal: subtotal - discount + SHIPPING,
    } as Parameters<typeof placeOrder>[1],
    provider,
  );
}
const row = async (id: string) => (await db.select().from(s.orders).where(eq(s.orders.id, id)))[0]!;
const firstAttempt = async (orderId: string) => (await db.select().from(s.payments).where(eq(s.payments.orderId, orderId)).orderBy(asc(s.payments.attempt)))[0]!;
async function payTransfer(orderId: string) {
  const p = await firstAttempt(orderId);
  return confirmTransfer(
    adminId,
    p.id,
    transferConfirmationSchema.parse({ amount: String(p.amount), receivedOn: chileDate(), bankReference: `OP-${randomUUID().slice(0, 8)}`, note: "", commandId: randomUUID() }),
  );
}
async function paySimulated(orderId: string) {
  const p = await firstAttempt(orderId);
  simulator.decide(p.providerReference!, "PAID");
  await receiveProviderInput("simulado", "return", { eventId: null, externalId: p.providerReference!, payload: {} });
}

describe("reconciliación de pedidos, pagos, reservas y movimientos (T-201…T-206)", () => {
  it("después de un día mixto de operación todo cuadra", async () => {
    const a = await makeVariant(10);
    const b = await makeVariant(5);
    await saveCoupon(adminId, null, couponSchema.parse({ code: "QA10", kind: "PERCENT", value: "10", active: "on" }));

    // O1: transferencia con cupón, pagada y llevada hasta entregada.
    const o1 = await order([[a.id, 2], [b.id, 1]], "transferencia", { code: "QA10", percent: 10 });
    await payTransfer(o1.id);
    for (const to of ["PROCESSING", "SHIPPED", "DELIVERED"] as const) await changeOrderStatus(adminId, o1.id, { to, note: null });
    // O2: transferencia cancelada en el panel antes del pago.
    const o2 = await order([[a.id, 1]], "transferencia");
    await changeOrderStatus(adminId, o2.id, { to: "CANCELLED", note: "Cliente pidió anular" });
    // O3: transferencia que vence sin pago (la reserva caduca y corre el job).
    const o3 = await order([[b.id, 1]], "transferencia");
    await db.update(s.stockReservations).set({ expiresAt: sql`now() - interval '1 minute'` }).where(eq(s.stockReservations.orderId, o3.id));
    await expireOrders();
    // O4: pasarela, pagado y anulado antes del despacho reponiendo stock.
    const o4 = await order([[a.id, 3]], "simulado");
    await paySimulated(o4.id);
    await refundOrder(adminId, o4.id, { note: "Arrepentimiento", restock: true });
    // O5: pasarela, pagado, despachado y devuelto sin reponer (llegó dañado).
    const o5 = await order([[b.id, 1]], "simulado");
    await paySimulated(o5.id);
    await changeOrderStatus(adminId, o5.id, { to: "PROCESSING", note: null });
    await changeOrderStatus(adminId, o5.id, { to: "SHIPPED", note: null });
    await refundOrder(adminId, o5.id, { note: "Llegó dañado", restock: false });
    // O6: transferencia pendiente (reserva vigente).
    const o6 = await order([[a.id, 1]], "transferencia");

    // Estados finales esperados (T-201).
    expect(await row(o1.id)).toMatchObject({ status: "DELIVERED", paymentStatus: "PAID", couponCode: "QA10" });
    expect(await row(o2.id)).toMatchObject({ status: "CANCELLED", paymentStatus: "CANCELLED" });
    expect(await row(o3.id)).toMatchObject({ status: "CANCELLED", paymentStatus: "EXPIRED" });
    expect(await row(o4.id)).toMatchObject({ status: "CANCELLED", paymentStatus: "REFUNDED" });
    expect(await row(o5.id)).toMatchObject({ status: "REFUNDED", paymentStatus: "REFUNDED" });
    expect(await row(o6.id)).toMatchObject({ status: "PENDING_PAYMENT" });

    // Totales del pedido = Σ líneas − descuento + despacho (T-202).
    for (const o of [o1, o2, o3, o4, o5, o6]) {
      const r = await row(o.id);
      const items = await db.select().from(s.orderItems).where(eq(s.orderItems.orderId, o.id));
      const lines = items.reduce((t, i) => t + i.unitPrice * i.quantity, 0);
      expect(r.subtotal).toBe(lines);
      expect(r.total).toBe(r.subtotal - r.discountTotal + r.shippingTotal);
    }
    expect((await row(o1.id)).discountTotal).toBe(Math.floor(3000 * 0.1));

    // Stock físico = Σ movimientos; reservado = Σ reservas activas; nunca negativo (T-203).
    for (const v of [a, b]) {
      const [variant] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, v.id));
      const [movesSum] = await db
        .select({ sum: sql<number>`coalesce(sum(${s.inventoryMovements.quantity}), 0)::int` })
        .from(s.inventoryMovements)
        .where(eq(s.inventoryMovements.variantId, v.id));
      const [reservedSum] = await db
        .select({ active: sql<number>`coalesce(sum(${s.stockReservations.quantity}), 0)::int` })
        .from(s.stockReservations)
        .where(and(eq(s.stockReservations.variantId, v.id), eq(s.stockReservations.status, "ACTIVE")));
      expect(variant!.stockOnHand).toBe(movesSum!.sum);
      expect(variant!.stockReserved).toBe(reservedSum!.active);
      expect(variant!.stockOnHand).toBeGreaterThanOrEqual(variant!.stockReserved);
    }
    // a: 10 − 2 (O1) − 3 (O4) + 3 (reposición O4) = 8 en bodega, 1 reservado (O6).
    // b: 5 − 1 (O1) − 1 (O5, sin reposición) = 3 en bodega; O3 venció y liberó su reserva.
    const [va] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, a.id));
    const [vb] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, b.id));
    expect([va!.stockOnHand, va!.stockReserved, vb!.stockOnHand, vb!.stockReserved]).toEqual([8, 1, 3, 0]);

    // Cada pedido pagado tiene exactamente una venta por línea y a lo más una reversa (T-204).
    const moves = await db.select().from(s.inventoryMovements);
    const of = (orderId: string, type: string) => moves.filter((m) => m.referenceId === orderId && m.type === type);
    expect(of(o1.id, "SALE").map((m) => m.quantity).sort((x, y) => x - y)).toEqual([-2, -1]);
    expect(of(o4.id, "SALE")).toHaveLength(1);
    expect(of(o4.id, "SALE_CANCELLED")).toMatchObject([{ quantity: 3 }]);
    expect(of(o5.id, "SALE")).toHaveLength(1);
    expect(of(o5.id, "RETURN")).toHaveLength(0);
    for (const o of [o2, o3, o6]) expect(moves.filter((m) => m.referenceId === o.id)).toHaveLength(0);

    // Reservas: cada pedido terminó con la suya consumida, liberada o vigente; nunca dos estados (T-205).
    const res = await db.select().from(s.stockReservations);
    const resOf = (orderId: string) => res.filter((r) => r.orderId === orderId).map((r) => r.status).sort();
    expect(resOf(o1.id)).toEqual(["CONSUMED", "CONSUMED"]);
    expect(resOf(o2.id)).toEqual(["RELEASED"]);
    expect(resOf(o3.id)).toEqual(["RELEASED"]);
    expect(resOf(o6.id)).toEqual(["ACTIVE"]);

    // Reporte del día = pedidos pagados hoy (aunque después se anulen); lo anulado se informa aparte (T-206).
    const today = chileDate();
    const report = await salesSummary({ from: today, to: today, group: "dia" });
    const paid = [o1, o4, o5].map((o) => o.id);
    const paidTotal = (await Promise.all(paid.map(row))).reduce((t, r) => t + r.total, 0);
    expect(report).toMatchObject({ orders: 3, total: paidTotal, reversed: { orders: 2 } });
    expect(report.netOfReversals).toBe((await row(o1.id)).total);

    // Correos encolados por hecho, uno de cada tipo y sin duplicados.
    const mails = await db.select({ key: s.emailOutbox.key }).from(s.emailOutbox).where(eq(s.emailOutbox.orderId, o1.id));
    const kinds = mails.map((m) => m.key.split(":")[0]).sort();
    expect(kinds).toEqual(expect.arrayContaining(["order.paid", "order.received", "order.shipped"]));
    expect(new Set(mails.map((m) => m.key)).size).toBe(mails.length);
  });

  it("repetir operaciones terminadas no deja efectos dobles (T-207)", async () => {
    const a = await makeVariant(4);
    const o = await order([[a.id, 2]], "transferencia");
    await payTransfer(o.id);
    // Una segunda confirmación (otro formulario, otra operación) sobre un pago ya registrado se rechaza y no vende de nuevo.
    await expect(payTransfer(o.id)).rejects.toThrow("Este pago ya fue registrado.");
    // Repetir vencimiento y entregas: transiciones inválidas se rechazan sin tocar stock.
    await expireOrders();
    await changeOrderStatus(adminId, o.id, { to: "PROCESSING", note: null });
    await expect(changeOrderStatus(adminId, o.id, { to: "PENDING_PAYMENT", note: null })).rejects.toThrow();
    const sales = await db.select().from(s.inventoryMovements).where(and(eq(s.inventoryMovements.referenceId, o.id), eq(s.inventoryMovements.type, "SALE")));
    expect(sales).toHaveLength(1);
    const [v] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, a.id));
    expect(v).toMatchObject({ stockOnHand: 2, stockReserved: 0 });
    expect(await row(o.id)).toMatchObject({ status: "PROCESSING", paymentStatus: "PAID" });
  });
});
