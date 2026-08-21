"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { variantLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
/* valideringsschema för kassa-formuläret, med fält för namn, e-post, telefon, adress, postnummer och ort.
Använder zod för att säkerställa att alla fält är ifyllda och att e-postadressen är giltig. */
const checkoutSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.email(),
  phone: z
    .string()
    .min(1)
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Ogiltigt telefonnummer"),
  addressLine1: z.string().min(1).max(200),
  addressLine2: z.string().max(200).optional(),
  postalCode: z
    .string()
    .regex(/^\d{3}\s?\d{2}$/, "Ogiltigt postnummer"),
  city: z.string().min(1).max(100),
  // Genereras en gång per kassaförsök på klienten (crypto.randomUUID()) och
  // skickas med varje anrop av createOrder — förhindrar att dubbelklick eller
  // en nätverksretry på samma formulärinskickning skapar dubbla ordrar/Stripe-sessioner.
  idempotencyKey: z.uuid(),
  items: z
    .array(
      z.object({
        variantId: z.string(),
        quantity: z.number().int().positive(),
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
    return { error: "Formuläret innehåller fel. Kontrollera dina uppgifter." };
  }
  const data = parsed.data;

  if (!stripe) {
    return {
      error: "Betalning är inte konfigurerad ännu. Försök igen senare.",
    };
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
    return {
      error:
        "Den här beställningen behandlas redan eller har gått ut. Ladda om sidan och försök igen.",
    };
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
    return {
      error:
        "Ett eller flera konstverk i varukorgen är inte längre tillgängliga.",
    };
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
          where: { id: { in: originalVariantIds }, inStock: true },
          data: { inStock: false },
        });
        if (claimed.count !== originalVariantIds.length) {
          throw new Error("SOLD_OUT");
        }
      }

      return tx.order.create({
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
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SOLD_OUT") {
      return {
        error:
          "Tyvärr hann ett av originalverken i din varukorg säljas till någon annan. Uppdatera varukorgen och försök igen.",
      };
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
      success_url: `${siteUrl}/tack/${orderNumber}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/kassa`,
      metadata: { orderId: order.id },
    },
    { idempotencyKey: data.idempotencyKey },
  );

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  if (!session.url) {
    return { error: "Kunde inte starta Stripe-betalningen. Försök igen." };
  }

  redirect(session.url);
}
