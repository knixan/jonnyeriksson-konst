-- CreateTable
CREATE TABLE "ShippingRate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "priceOre" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ShippingRate_pkey" PRIMARY KEY ("id")
);

-- Seed the three shipping classes described by the store owner: A4, A3/A2,
-- and free shipping for one-of-a-kind original paintings.
INSERT INTO "ShippingRate" ("id", "name", "priceOre", "sortOrder") VALUES
    ('shipping-rate-a4', 'A4', 4900, 0),
    ('shipping-rate-a3-a2', 'A3 / A2', 8900, 1),
    ('shipping-rate-original', 'Original (gratis frakt)', 0, 2);

-- AlterTable (nullable for now so we can backfill existing rows)
ALTER TABLE "ProductVariant" ADD COLUMN "shippingRateId" TEXT;

-- Backfill: originals ship free, prints are classed by their size prefix.
UPDATE "ProductVariant" pv
SET "shippingRateId" = 'shipping-rate-original'
FROM "Product" p
WHERE pv."productId" = p."id" AND p."type" = 'ORIGINAL';

UPDATE "ProductVariant"
SET "shippingRateId" = 'shipping-rate-a4'
WHERE "shippingRateId" IS NULL AND "size" ILIKE 'A4%';

UPDATE "ProductVariant"
SET "shippingRateId" = 'shipping-rate-a3-a2'
WHERE "shippingRateId" IS NULL;

-- AlterTable
ALTER TABLE "ProductVariant" ALTER COLUMN "shippingRateId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_shippingRateId_fkey" FOREIGN KEY ("shippingRateId") REFERENCES "ShippingRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "ShippingSettings" DROP COLUMN "flatRateOre";
