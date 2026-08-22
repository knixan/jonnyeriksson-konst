"use server";

import { revalidatePath } from "next/cache";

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

  // En avbruten order som redan var betald markeras som återbetald — det
  // ändrar bara etiketten i adminpanelen, den faktiska återbetalningen görs
  // separat i Stripe Dashboard.
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { paymentStatus: true },
  });
  const paymentStatus =
    status === "CANCELLED" && order?.paymentStatus === "PAID"
      ? "REFUNDED"
      : undefined;

  await prisma.order.update({
    where: { id: orderId },
    data: { status, paymentStatus },
  });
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

  await prisma.order.delete({ where: { id: orderId } });
  revalidatePath("/admin/bestallningar");
}
