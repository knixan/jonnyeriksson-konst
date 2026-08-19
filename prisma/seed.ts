import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const malningar = await prisma.category.upsert({
    where: { slug: "malningar" },
    update: {},
    create: { name: "Målningar", slug: "malningar" },
  });

  const grafik = await prisma.category.upsert({
    where: { slug: "grafik" },
    update: {},
    create: { name: "Grafik", slug: "grafik" },
  });

  const original = await prisma.category.upsert({
    where: { slug: "original" },
    update: {},
    create: { name: "Original", slug: "original" },
  });

  const shippingA4 = await prisma.shippingRate.upsert({
    where: { id: "shipping-rate-a4" },
    update: {},
    create: {
      id: "shipping-rate-a4",
      name: "A4",
      priceOre: 4900,
      sortOrder: 0,
    },
  });

  const shippingA3A2 = await prisma.shippingRate.upsert({
    where: { id: "shipping-rate-a3-a2" },
    update: {},
    create: {
      id: "shipping-rate-a3-a2",
      name: "A3 / A2",
      priceOre: 8900,
      sortOrder: 1,
    },
  });

  const shippingOriginal = await prisma.shippingRate.upsert({
    where: { id: "shipping-rate-original" },
    update: {},
    create: {
      id: "shipping-rate-original",
      name: "Original (gratis frakt)",
      priceOre: 0,
      sortOrder: 2,
    },
  });

  await prisma.product.upsert({
    where: { slug: "vinterlandskap" },
    update: {},
    create: {
      slug: "vinterlandskap",
      name: "Vinterlandskap",
      description:
        "Ett stämningsfullt vinterlandskap i varma jordtoner, målat i olja på duk.",
      type: "ORIGINAL",
      status: "ACTIVE",
      categories: { connect: { id: original.id } },
      variants: {
        create: [
          {
            size: "Original, 60x80 cm",
            framed: false,
            priceOre: 850000,
            shippingRateId: shippingOriginal.id,
          },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "sommaraeng" },
    update: {},
    create: {
      slug: "sommaraeng",
      name: "Sommaräng",
      description: "Print av ett ljust sommarmotiv i akvarell.",
      type: "PRINT",
      status: "ACTIVE",
      categories: { connect: { id: malningar.id } },
      variants: {
        create: [
          {
            size: "A4",
            framed: false,
            priceOre: 39900,
            shippingRateId: shippingA4.id,
            sortOrder: 0,
          },
          {
            size: "A4",
            framed: true,
            priceOre: 69900,
            shippingRateId: shippingA4.id,
            sortOrder: 1,
          },
          {
            size: "A3",
            framed: false,
            priceOre: 59900,
            shippingRateId: shippingA3A2.id,
            sortOrder: 2,
          },
          {
            size: "A3",
            framed: true,
            priceOre: 94900,
            shippingRateId: shippingA3A2.id,
            sortOrder: 3,
          },
          {
            size: "50x70 cm",
            framed: false,
            priceOre: 89900,
            shippingRateId: shippingA3A2.id,
            sortOrder: 4,
          },
          {
            size: "50x70 cm",
            framed: true,
            priceOre: 149900,
            shippingRateId: shippingA3A2.id,
            sortOrder: 5,
          },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "skogsstig" },
    update: {},
    create: {
      slug: "skogsstig",
      name: "Skogsstig",
      description:
        "Grafiskt tryck i begränsad upplaga, inspirerat av Närkes skogar.",
      type: "PRINT",
      status: "ACTIVE",
      categories: { connect: { id: grafik.id } },
      variants: {
        create: [
          {
            size: "A4",
            framed: false,
            priceOre: 44900,
            shippingRateId: shippingA4.id,
            sortOrder: 0,
          },
          {
            size: "A3",
            framed: false,
            priceOre: 64900,
            shippingRateId: shippingA3A2.id,
            sortOrder: 1,
          },
        ],
      },
    },
  });

  await prisma.shippingSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, freeShippingThresholdOre: 100000 },
  });

  console.log("Seed klar.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
