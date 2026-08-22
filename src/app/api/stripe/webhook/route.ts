import { NextResponse, type NextRequest } from "next/server";

import { sendOrderConfirmationEmail } from "@/lib/order-email";
import { releaseOriginalStock } from "@/lib/order-stock";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

// Atomär "claim" — where: paymentStatus not PAID garanterar att bara ett av
// flera samtidiga (t.ex. dubbelskickade) webhook-anrop för samma order
// markerar den som betald och skickar orderbekräftelsen.
async function markOrderPaid(orderId: string) {
  const updated = await prisma.order.updateMany({
    where: { id: orderId, paymentStatus: { not: "PAID" } },
    data: { paymentStatus: "PAID" },
  });
  if (updated.count === 0) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (order) await sendOrderConfirmationEmail(order);
}

// Atomär "release" — where: paymentStatus not PAID garanterar att en order
// som redan hunnit betalas (t.ex. en sen async_payment_succeeded som korsar
// en expired-webhook) aldrig avbryts eller får sitt originalverk frigivet.
async function cancelUnpaidOrder(orderId: string) {
  const updated = await prisma.order.updateMany({
    where: { id: orderId, paymentStatus: { not: "PAID" } },
    data: { paymentStatus: "CANCELLED" },
  });
  if (updated.count === 0) return;

  await releaseOriginalStock(orderId);
}

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe är inte konfigurerat" },
      { status: 500 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Saknar signatur" }, { status: 400 });
  }

  const body = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    return NextResponse.json(
      { error: `Ogiltig webhook-signatur: ${(error as Error).message}` },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    // Kortbetalningar (payment_method_types: ["card"]) är alltid "paid" direkt
    // här, men vi kollar payment_status explicit ifall en fördröjd betalmetod
    // någonsin aktiveras i Stripe-kontot — då väntar vi på async_payment_succeeded.
    if (orderId && session.payment_status === "paid") {
      await markOrderPaid(orderId);
    }
  }

  if (event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await markOrderPaid(orderId);
    }
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await cancelUnpaidOrder(orderId);
    }
  }

  // Stripe Checkout-sessioner går ut (som standard efter 24 timmar) om kunden
  // aldrig slutför betalningen — t.ex. om de bara lämnar sidan. Utan den här
  // hanteringen förblir ordern PENDING och ett eventuellt originalverk i den
  // förblir markerat som slutsålt för alltid, trots att inget köp gjordes.
  if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await cancelUnpaidOrder(orderId);
    }
  }

  return NextResponse.json({ received: true });
}
