import { prisma } from "@/lib/prisma";

// Original-varianter (unika konstverk) markeras `inStock: false` så snart en
// order skapas — innan betalningen är klar (se kassa/actions.ts). Om ordern
// sedan aldrig betalas (utgången Stripe-session, misslyckad betalning, eller
// manuellt avbruten/borttagen av admin) måste den reservationen frigöras,
// annars förblir verket "slutsålt" för alltid utan att någon köpte det.
export async function releaseOriginalStock(orderId: string) {
  const items = await prisma.orderItem.findMany({
    where: { orderId, variantId: { not: null } },
    select: {
      variant: { select: { id: true, product: { select: { type: true } } } },
    },
  });

  const originalVariantIds = items
    .map((item) => item.variant)
    .filter(
      (variant) => variant !== null && variant.product.type === "ORIGINAL",
    )
    .map((variant) => variant!.id);

  if (originalVariantIds.length === 0) return;

  await prisma.productVariant.updateMany({
    where: { id: { in: originalVariantIds } },
    data: { inStock: true },
  });
}
