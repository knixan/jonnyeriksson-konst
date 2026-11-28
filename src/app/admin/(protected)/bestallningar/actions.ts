"use server";

import { revalidatePath } from "next/cache";

import {
  sendOrderCancelledEmail,
  sendOrderShippedEmail,
} from "@/lib/order-email";
import { releaseOriginalStock } from "@/lib/order-stock";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import { stripe } from "@/lib/stripe";

async function expireCheckoutSession(sessionId: string) {
  if (!stripe) return "Stripe är inte konfigurerat.";

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.status === "expired") return null;
    if (session.status !== "open") {
      return "Stripe-sessionen kan inte längre avbrytas eftersom betalningen redan har startat.";
    }
    await stripe.checkout.sessions.expire(sessionId);
    return null;
  } catch {
    return "Stripe-sessionen kunde inte stängas. Ordern ändrades inte.";
  }
}

export async function updateOrderStatus(orderId: string, formData: FormData) {
  await requireSession();
  const status = String(formData.get("status"));
  if (
    status !== "NEW" &&
    status !== "PROCESSING" &&
    status !== "SHIPPED" &&
    status !== "CANCELLED"
  )
    return;

  const trackingNumberRaw = String(formData.get("trackingNumber") ?? "")
    .trim()
    .slice(0, 100);
  const trackingNumber = trackingNumberRaw || null;

  const existing = await prisma.order.findUnique({
    where: { id: orderId },
    select: { status: true, paymentStatus: true, stripeSessionId: true },
  });
  if (!existing) return { error: "Ordern hittades inte." };
  if (existing.status === "CANCELLED" && status !== "CANCELLED") {
    return { error: "En avbruten order kan inte återaktiveras." };
  }

  if (
    status === "CANCELLED" &&
    existing.status !== "CANCELLED" &&
    existing.paymentStatus === "PENDING" &&
    existing.stripeSessionId
  ) {
    const expireError = await expireCheckoutSession(existing.stripeSessionId);
    if (expireError) return { error: expireError };
  }

  // En avbruten order som redan var betald markeras som återbetald — det
  // ändrar bara etiketten i adminpanelen, den faktiska återbetalningen görs
  // separat i Stripe Dashboard.
  const paymentStatus =
    status === "CANCELLED" && existing.paymentStatus === "PAID"
      ? "REFUNDED"
      : status === "CANCELLED" && existing.paymentStatus === "PENDING"
        ? "CANCELLED"
        : undefined;

  let updated;
  if (
    status === "CANCELLED" &&
    existing.status !== "CANCELLED" &&
    existing.paymentStatus === "PENDING"
  ) {
    const cancelled = await prisma.order.updateMany({
      where: { id: orderId, paymentStatus: "PENDING" },
      data: { status, paymentStatus, trackingNumber },
    });
    if (cancelled.count === 0) {
      return { error: "Betalningen hann ändras. Kontrollera ordern igen." };
    }
    updated = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  } else {
    updated = await prisma.order.update({
      where: { id: orderId },
      data: { status, paymentStatus, trackingNumber },
    });
  }

  // Skickar bara "skickad"-mejlet när statusen faktiskt ändras TILL Skickad —
  // inte varje gång formuläret sparas medan ordern redan är skickad (t.ex.
  // om spårningsnumret rättas i efterhand).
  if (status === "SHIPPED" && existing?.status !== "SHIPPED") {
    await sendOrderShippedEmail(updated);
  }

  // Samma sak för avbruten: bara vid själva övergången, och bara då frigörs
  // ett ev. reserverat originalverk — annars förblir det slutsålt för alltid
  // trots att ordern som reserverade det avbröts.
  if (
    status === "CANCELLED" &&
    existing.status !== "CANCELLED" &&
    existing.paymentStatus === "PENDING"
  ) {
    await releaseOriginalStock(orderId);
    await sendOrderCancelledEmail(updated);
  }

  revalidatePath(`/admin/bestallningar/${orderId}`);
  revalidatePath("/admin/bestallningar");
}

export async function deleteOrder(
  orderId: string,
): Promise<{ error: string } | void> {
  await requireSession();

  // Bara ordrar som aldrig betalats får raderas — bokföringslagen kräver att
  // sålda (och återbetalade) ordrar sparas i minst 7 år. Markera dem som
  // avbrutna istället (updateOrderStatus).
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { paymentStatus: true, stripeSessionId: true },
  });
  if (!order) return;
  if (order.paymentStatus !== "PENDING") {
    return {
      error:
        "Bara obetalda ordrar kan tas bort av bokföringsskäl. Markera den som avbruten istället.",
    };
  }

  if (order.stripeSessionId) {
    const expireError = await expireCheckoutSession(order.stripeSessionId);
    if (expireError) return { error: expireError };

    const cancelled = await prisma.order.updateMany({
      where: { id: orderId, paymentStatus: "PENDING" },
      data: { status: "CANCELLED", paymentStatus: "CANCELLED" },
    });
    if (cancelled.count === 0) {
      return { error: "Betalningen hann ändras. Kontrollera ordern igen." };
    }
    await releaseOriginalStock(orderId);
    revalidatePath(`/admin/bestallningar/${orderId}`);
    revalidatePath("/admin/bestallningar");
    return {
      error:
        "Ordern hade en Stripe-session och har därför markerats som avbruten i stället för att raderas.",
    };
  }

  // Frigör ett ev. reserverat originalverk innan ordern (och dess orderrader)
  // tas bort, annars går det inte längre att slå upp vilka varianter den låste.
  await releaseOriginalStock(orderId);
  await prisma.order.delete({ where: { id: orderId } });
  revalidatePath("/admin/bestallningar");
}
