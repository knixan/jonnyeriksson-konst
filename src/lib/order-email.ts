import type { Order, OrderItem } from "@/generated/prisma/client";
import { formatPrice } from "@/lib/format";
import { mailer, sendMailWithRetry } from "@/lib/mailer";

export async function sendOrderConfirmationEmail(
  order: Order & { items: OrderItem[] },
) {
  if (!mailer) {
    console.error(
      "Kan inte skicka orderbekräftelse: SMTP är inte konfigurerat.",
    );
    return;
  }

  const lines = order.items.map(
    (item) =>
      `${item.productName} (${item.variantLabel}) × ${item.quantity} – ${formatPrice(item.lineTotalOre)}`,
  );

  const text = [
    `Hej ${order.customerName},`,
    "",
    `Tack för din beställning! Här är en bekräftelse på ordernummer ${order.orderNumber}.`,
    "",
    ...lines,
    "",
    `Frakt: ${formatPrice(order.shippingOre)}`,
    `Totalt: ${formatPrice(order.totalOre)}`,
    "",
    "Leveransadress:",
    order.addressLine1,
    order.addressLine2 ?? "",
    `${order.postalCode} ${order.city}`,
    order.country,
    "",
    "Vi hör av oss när din order skickas.",
  ]
    .filter(Boolean)
    .join("\n");

  await sendMailWithRetry(
    {
      from: process.env.SMTP_USER,
      to: order.customerEmail,
      subject: `Orderbekräftelse ${order.orderNumber} – jonnyeriksson.art`,
      text,
    },
    { logLabel: `orderbekräftelse (${order.orderNumber})` },
  );
}

export async function sendOrderShippedEmail(order: Order) {
  if (!mailer) {
    console.error("Kan inte skicka skickad-mejl: SMTP är inte konfigurerat.");
    return;
  }

  const text = [
    `Hej ${order.customerName},`,
    "",
    `Din beställning ${order.orderNumber} är nu skickad!`,
    "",
    order.trackingNumber ? `Spårningsnummer: ${order.trackingNumber}` : "",
    "",
    "Tack för ditt köp!",
  ]
    .filter(Boolean)
    .join("\n");

  await sendMailWithRetry(
    {
      from: process.env.SMTP_USER,
      to: order.customerEmail,
      subject: `Din beställning ${order.orderNumber} är skickad – jonnyeriksson.art`,
      text,
    },
    { logLabel: `skickad-mejl (${order.orderNumber})` },
  );
}

export async function sendOrderCancelledEmail(order: Order) {
  if (!mailer) {
    console.error("Kan inte skicka avbruten-mejl: SMTP är inte konfigurerat.");
    return;
  }

  const wasRefunded = order.paymentStatus === "REFUNDED";

  const text = [
    `Hej ${order.customerName},`,
    "",
    `Din beställning ${order.orderNumber} har avbrutits.`,
    wasRefunded
      ? "Betalningen återbetalas till din betalmetod inom några bankdagar."
      : "",
    "",
    "Har du frågor om detta är du varmt välkommen att höra av dig.",
  ]
    .filter(Boolean)
    .join("\n");

  await sendMailWithRetry(
    {
      from: process.env.SMTP_USER,
      to: order.customerEmail,
      subject: `Din beställning ${order.orderNumber} har avbrutits – jonnyeriksson.art`,
      text,
    },
    { logLabel: `avbruten-mejl (${order.orderNumber})` },
  );
}
