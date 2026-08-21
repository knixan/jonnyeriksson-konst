"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";

export async function updateShippingSettings(formData: FormData) {
  await requireSession();

  const rawThreshold = formData.get("freeShippingThresholdKr");
  const parsedThreshold = rawThreshold ? Number(rawThreshold) : null;
  const freeShippingThresholdOre =
    parsedThreshold != null &&
    Number.isFinite(parsedThreshold) &&
    parsedThreshold >= 0
      ? Math.round(parsedThreshold * 100)
      : null;

  await prisma.shippingSettings.upsert({
    where: { id: 1 },
    update: { freeShippingThresholdOre },
    create: { id: 1, freeShippingThresholdOre },
  });

  revalidatePath("/admin/frakt");
}

export async function createShippingRate(formData: FormData) {
  await requireSession();

  const name = String(formData.get("name") ?? "")
    .trim()
    .slice(0, 100);
  const priceKr = Number(formData.get("priceKr"));
  if (!name || !Number.isFinite(priceKr) || priceKr < 0) return;

  const last = await prisma.shippingRate.findFirst({
    orderBy: { sortOrder: "desc" },
  });

  await prisma.shippingRate.create({
    data: {
      name,
      priceOre: Math.round(priceKr * 100),
      sortOrder: (last?.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/admin/frakt");
}

export async function updateShippingRate(rateId: string, formData: FormData) {
  await requireSession();

  const name = String(formData.get("name") ?? "")
    .trim()
    .slice(0, 100);
  const priceKr = Number(formData.get("priceKr"));
  if (!name || !Number.isFinite(priceKr) || priceKr < 0) return;

  await prisma.shippingRate.update({
    where: { id: rateId },
    data: { name, priceOre: Math.round(priceKr * 100) },
  });

  revalidatePath("/admin/frakt");
}

export async function deleteShippingRate(
  rateId: string,
): Promise<{ error: string } | void> {
  await requireSession();

  const inUse = await prisma.productVariant.count({
    where: { shippingRateId: rateId },
  });
  if (inUse > 0) {
    return {
      error:
        "Fraktklassen används av en eller flera produkter och kan inte tas bort.",
    };
  }

  await prisma.shippingRate.delete({ where: { id: rateId } });
  revalidatePath("/admin/frakt");
}
