"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getT } from "@/i18n/server";
import { languages } from "@/i18n/settings";
import { variantLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { stripe } from "@/lib/stripe";
/* valideringsschema för kassa-formuläret, med fält för namn, e-post, telefon, adress, postnummer och ort.
Använder zod för att säkerställa att alla fält är ifyllda och att e-postadressen är giltig. */
const checkoutSchema = z.object({
  lng: z.enum(languages),
  name: z.string().min(1).max(100),
  email: z.email(),
  phone: z
    .string()
    .min(1)
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Ogiltigt telefonnummer"),
  addressLine1: z.string().min(1).max(200),
  addressLine2: z.string().max(200).optional(),
  postalCode: z.string().regex(/^\d{3}\s?\d{2}$/, "Ogiltigt postnummer"),
  city: z.string().min(1).max(100),
  // Genereras en gång per kassaförsök på klienten (crypto.randomUUID()) och
  // skickas med varje anrop av createOrder — förhindrar att dubbelklick eller
  // en nätverksretry på samma formulärinskickning skapar dubbla ordrar/Stripe-sessioner.
  idempotencyKey: z.uuid(),
  items: z
    .array(
      z.object({
        variantId: z.string(),
        // Tak på 20 st per rad — högre är orealistiskt för konsttryck och
        // skyddar mot orimliga/felaktiga beställningar från manipulerad indata.
        quantity: z.number().int().positive().max(20),
      }),
    )
    .min(1),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

type ActionResult = { error: string };

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `JE-${datePart}-${randomPart}`;
}

async function calculateShipping(
  items: { variantId: string; quantity: number }[],
  variants: {
    id: string;
    priceOre: number;
    shippingRate: { priceOre: number };
  }[],
) {
  const subtotalOre = items.reduce((sum, item) => {
    const variant = variants.find((v) => v.id === item.variantId);
    return sum + (variant?.priceOre ?? 0) * item.quantity;
  }, 0);

  const shippingSettings = await prisma.shippingSettings.findUnique({
    where: { id: 1 },
  });
  const freeThreshold = shippingSettings?.freeShippingThresholdOre;

  // Allt skickas i samma paket, så frakten blir den dyraste fraktklassen
  // bland varorna i varukorgen — inte summan av varje enskild vara.
  const highestShippingRateOre = Math.max(
    0,
    ...items.map(
      (item) =>
        variants.find((v) => v.id === item.variantId)?.shippingRate.priceOre ??
        0,
    ),
  );
  const shippingOre =
    freeThreshold != null && subtotalOre >= freeThreshold
      ? 0
      : highestShippingRateOre;

  return { subtotalOre, shippingOre };
}

export async function getShippingEstimate(
  items: { variantId: string; quantity: number }[],
): Promise<{ shippingOre: number }> {
  if (items.length === 0) return { shippingOre: 0 };

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: items.map((item) => item.variantId) } },
    include: { shippingRate: true },
  });

  const { shippingOre } = await calculateShipping(items, variants);
  return { shippingOre };
}

export async function createOrder(
  input: CheckoutInput,
): Promise<ActionResult | void> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const t = await getT(input.lng ?? "sv", "checkout");
    return { error: t("errors.formHasErrors") };
  }
  const data = parsed.data;
  const t = await getT(data.lng, "checkout");

  // Best-effort skydd mot skriptad missbruk (t.ex. att medvetet reservera och
  // aldrig betala för originalverk för att låsa dem) — se lib/rate-limit.ts.
  const ip = await getClientIp();
  if (!checkRateLimit(`create-order:${ip}`, 8, 10 * 60_000)) {
    return { error: t("errors.tooManyRequests") };
  }

  if (!stripe) {
    return { error: t("errors.paymentNotConfigured") };
  }

  // Samma idempotencyKey har redan skapat en order (dubbelklick/nätverksretry
  // av samma formulärinskickning) — skicka kunden till den befintliga
  // Stripe-sessionen istället för att skapa en ny order.
  const existingOrder = await prisma.order.findUnique({
    where: { idempotencyKey: data.idempotencyKey },
  });
  if (existingOrder) {
    let existingSessionUrl: string | null = null;
    if (existingOrder.stripeSessionId) {
      try {
        const existingSession = await stripe.checkout.sessions.retrieve(
          existingOrder.stripeSessionId,
        );
        existingSessionUrl = existingSession.url;
      } catch {
        existingSessionUrl = null;
      }
    }
    if (existingSessionUrl) {
      redirect(existingSessionUrl);
    }
    return { error: t("errors.orderProcessing") };
  }

  const variantIds = data.items.map((item) => item.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true, shippingRate: true },
  });

  const lineItems = data.items.map((item) => {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || !variant.inStock) return null;
    return {
      variantId: variant.id,
      productName: variant.product.name,
      variantLabel: variantLabel(variant.size, variant.framed),
      unitPriceOre: variant.priceOre,
      quantity: item.quantity,
      lineTotalOre: variant.priceOre * item.quantity,
    };
  });

  if (lineItems.some((item) => item === null) || lineItems.length === 0) {
    return { error: t("errors.itemsUnavailable") };
  }
  const items = lineItems as NonNullable<(typeof lineItems)[number]>[];

  const { subtotalOre, shippingOre } = await calculateShipping(
    data.items,
    variants,
  );
  const totalOre = subtotalOre + shippingOre;

  const orderNumber = generateOrderNumber();

  // Originalmålningar finns bara i ett exemplar — markera dem som slutsålda
  // direkt när ordern läggs, oavsett betalningsmetod, så de inte kan köpas igen.
  const originalVariantIds = items
    .filter(
      (item) =>
        variants.find((v) => v.id === item.variantId)?.product.type ===
        "ORIGINAL",
    )
    .map((item) => item.variantId);

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      if (originalVariantIds.length > 0) {
        // Atomär "claim" — where: inStock true garanterar att bara en av
        // flera samtidiga köp av samma original kan lyckas. Om färre rader
        // träffas än förväntat har någon annan redan hunnit köpa verket.
        const claimed = await tx.productVariant.updateMany({
          where: {
            id: { in: originalVariantIds },
            inStock: true,
            reservedOrderId: null,
          },
          data: { inStock: false },
        });
        if (claimed.count !== originalVariantIds.length) {
          throw new Error("SOLD_OUT");
        }
      }

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          idempotencyKey: data.idempotencyKey,
          customerName: data.name,
          customerEmail: data.email,
          customerPhone: data.phone,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2 || null,
          postalCode: data.postalCode,
          city: data.city,
          subtotalOre,
          shippingOre,
          totalOre,
          paymentMethod: "STRIPE",
          items: { create: items },
        },
      });

      if (originalVariantIds.length > 0) {
        await tx.productVariant.updateMany({
          where: {
            id: { in: originalVariantIds },
            inStock: false,
            reservedOrderId: null,
          },
          data: { reservedOrderId: createdOrder.id },
        });
      }

      return createdOrder;
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SOLD_OUT") {
      return { error: t("errors.soldOutDuringCheckout") };
    }
    throw error;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: data.email,
      line_items: items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "sek",
          unit_amount: item.unitPriceOre,
          product_data: { name: `${item.productName} – ${item.variantLabel}` },
        },
      })),
      shipping_options: shippingOre
        ? [
            {
              shipping_rate_data: {
                type: "fixed_amount",
                fixed_amount: { amount: shippingOre, currency: "sek" },
                display_name: "Frakt",
              },
            },
          ]
        : undefined,
      success_url: `${siteUrl}/${data.lng}/tack/${orderNumber}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/${data.lng}/kassa`,
      metadata: { orderId: order.id },
    },
    { idempotencyKey: data.idempotencyKey },
  );

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  if (!session.url) {
    return { error: t("errors.stripeStartFailed") };
  }

  redirect(session.url);
}
