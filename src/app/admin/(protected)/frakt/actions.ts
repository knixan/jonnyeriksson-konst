"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");
}

export async function updateShippingSettings(formData: FormData) {
  await requireSession();

  const freeShippingThresholdKr = formData.get("freeShippingThresholdKr");

  await prisma.shippingSettings.upsert({
    where: { id: 1 },
    update: {
      freeShippingThresholdOre: freeShippingThresholdKr
        ? Math.round(Number(freeShippingThresholdKr) * 100)
        : null,
    },
    create: {
      id: 1,
      freeShippingThresholdOre: freeShippingThresholdKr
        ? Math.round(Number(freeShippingThresholdKr) * 100)
        : null,
    },
  });

  revalidatePath("/admin/frakt");
}

export async function createShippingRate(formData: FormData) {
  await requireSession();

  const name = String(formData.get("name") ?? "").trim();
  const priceKr = Number(formData.get("priceKr"));
  if (!name || Number.isNaN(priceKr)) return;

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

  const name = String(formData.get("name") ?? "").trim();
  const priceKr = Number(formData.get("priceKr"));
  if (!name || Number.isNaN(priceKr)) return;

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
