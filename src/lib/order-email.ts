import type { Order, OrderItem } from "@/generated/prisma/client";
import { formatPrice } from "@/lib/format";
import { mailer } from "@/lib/mailer";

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

  try {
    await mailer.sendMail({
      from: process.env.SMTP_USER,
      to: order.customerEmail,
      subject: `Orderbekräftelse ${order.orderNumber} – jonnyeriksson.art`,
      text,
    });
  } catch (error) {
    console.error("Kunde inte skicka orderbekräftelse-mail:", error);
  }
}
