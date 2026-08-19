"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";

export async function updateOrderStatus(orderId: string, formData: FormData) {
  await requireSession();
  const status = String(formData.get("status"));
  if (status !== "NEW" && status !== "PROCESSING" && status !== "SHIPPED")
    return;

  await prisma.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath(`/admin/bestallningar/${orderId}`);
  revalidatePath("/admin/bestallningar");
}
