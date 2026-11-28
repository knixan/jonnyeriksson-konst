-- Additive migration: track which pending order owns an original reservation.
ALTER TABLE "ProductVariant" ADD COLUMN "reservedOrderId" TEXT;

CREATE INDEX "ProductVariant_reservedOrderId_idx"
  ON "ProductVariant"("reservedOrderId");

ALTER TABLE "ProductVariant"
  ADD CONSTRAINT "ProductVariant_reservedOrderId_fkey"
  FOREIGN KEY ("reservedOrderId") REFERENCES "Order"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Only backfill an original when exactly one pending order can own its
-- existing reservation. Ambiguous legacy data remains untouched and must not
-- be released automatically.
WITH pending_reservations AS (
  SELECT oi."variantId", MIN(oi."orderId") AS "orderId"
  FROM "OrderItem" oi
  INNER JOIN "Order" o ON o."id" = oi."orderId"
  INNER JOIN "ProductVariant" pv ON pv."id" = oi."variantId"
  INNER JOIN "Product" p ON p."id" = pv."productId"
  WHERE oi."variantId" IS NOT NULL
    AND o."paymentStatus" = 'PENDING'
    AND p."type" = 'ORIGINAL'
    AND pv."inStock" = false
  GROUP BY oi."variantId"
  HAVING COUNT(DISTINCT oi."orderId") = 1
)
UPDATE "ProductVariant" pv
SET "reservedOrderId" = pending."orderId"
FROM pending_reservations pending
WHERE pv."id" = pending."variantId"
  AND pv."reservedOrderId" IS NULL;
