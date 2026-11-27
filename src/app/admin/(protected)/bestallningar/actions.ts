"use server";

import { revalidatePath } from "next/cache";

import {
  sendOrderCancelledEmail,
  sendOrderShippedEmail,
} from "@/lib/order-email";
import { releaseOriginalStock } from "@/lib/order-stock";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";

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
    select: { status: true, paymentStatus: true },
  });

  // En avbruten order som redan var betald markeras som återbetald — det
  // ändrar bara etiketten i adminpanelen, den faktiska återbetalningen görs
  // separat i Stripe Dashboard.
  const paymentStatus =
    status === "CANCELLED" && existing?.paymentStatus === "PAID"
      ? "REFUNDED"
      : undefined;

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status, paymentStatus, trackingNumber },
  });

  // Skickar bara "skickad"-mejlet när statusen faktiskt ändras TILL Skickad —
  // inte varje gång formuläret sparas medan ordern redan är skickad (t.ex.
  // om spårningsnumret rättas i efterhand).
  if (status === "SHIPPED" && existing?.status !== "SHIPPED") {
    await sendOrderShippedEmail(updated);
  }

  // Samma sak för avbruten: bara vid själva övergången, och bara då frigörs
  // ett ev. reserverat originalverk — annars förblir det slutsålt för alltid
  // trots att ordern som reserverade det avbröts.
  if (status === "CANCELLED" && existing?.status !== "CANCELLED") {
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
    select: { paymentStatus: true },
  });
  if (!order) return;
  if (order.paymentStatus !== "PENDING") {
    return {
      error:
        "Bara obetalda ordrar kan tas bort av bokföringsskäl. Markera den som avbruten istället.",
    };
  }

  // Frigör ett ev. reserverat originalverk innan ordern (och dess orderrader)
  // tas bort, annars går det inte längre att slå upp vilka varianter den låste.
  await releaseOriginalStock(orderId);
  await prisma.order.delete({ where: { id: orderId } });
  revalidatePath("/admin/bestallningar");
}
