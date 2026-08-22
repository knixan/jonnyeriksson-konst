import { notFound } from "next/navigation";

import { ClearCartOnMount } from "@/components/cart/clear-cart-on-mount";
import { getT } from "@/i18n/server";
import { resolveLng } from "@/i18n/settings";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
/* komponent för orderbekräftelse-sidan, som visar en tack-sida med ordernummer, lista över beställda produkter,
fraktkostnad och totalpris. Använder prisma för att hämta orderdata baserat på ordernummer-parametern.
Om ordern inte hittas visas en 404-sida. */
export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ lng: string; orderNumber: string }>;
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { lng: rawLng, orderNumber } = await params;
  const { session_id: sessionId } = await searchParams;
  const lng = resolveLng(rawLng);
  const [order, t] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    }),
    getT(lng, "checkout"),
  ]);

  // Ordernummer är gissbara (JE-ÅÅÅÅMMDD-XXXX, ~1,7 miljoner kombinationer
  // per dag), så den här sidan visar inte orderdetaljer åt vem som helst som
  // gissar rätt — bara åt den som kommer hit via Stripes success_url, som
  // innehåller den ogissbara session_id:t för just den ordern.
  if (!order || !order.stripeSessionId || order.stripeSessionId !== sessionId) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <ClearCartOnMount />
      <h1 className="text-4xl text-foreground">{t("confirmation.title")}</h1>
      <p className="mt-2 text-muted-foreground">
        {t("confirmation.orderNumber", { orderNumber: order.orderNumber })}
      </p>

      <div className="mt-8 flex flex-col gap-2">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex justify-between border-b border-border py-2 text-sm"
          >
            <span className="text-primary">
              {item.productName} ({item.variantLabel}) × {item.quantity}
            </span>
            <span className="text-foreground">
              {formatPrice(item.lineTotalOre)}
            </span>
          </div>
        ))}
        <div className="mt-2 flex justify-between text-sm text-muted-foreground">
          <span>{t("shipping")}</span>
          <span>{formatPrice(order.shippingOre)}</span>
        </div>
        <div className="mt-1 flex justify-between text-lg">
          <span className="text-primary">{t("total")}</span>
          <span className="text-foreground">{formatPrice(order.totalOre)}</span>
        </div>
      </div>

      <div className="mt-8 rounded-md bg-secondary px-6 py-5 text-secondary-foreground">
        <p className="text-sm">
          {order.paymentStatus === "PAID"
            ? t("confirmation.paid")
            : t("confirmation.pending")}
        </p>
        {order.trackingNumber ? (
          <p className="mt-1 text-sm">
            {t("confirmation.trackingNumber", {
              trackingNumber: order.trackingNumber,
            })}
          </p>
        ) : null}
      </div>
    </div>
  );
}
