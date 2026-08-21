"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import type { ProductFormValues } from "@/components/admin/product-form";

// Slugen används rakt av i URL:er och revalidatePath(`/produkter/${slug}`) —
// utan formatkontroll kan t.ex. ett "/" i slugen ge en felaktig revalidate-path.
const productSchema = z.object({
  name: z.string().min(1).max(200),
  nameEn: z.string().max(200).optional(),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Slugen får bara innehålla små bokstäver, siffror och bindestreck.",
    ),
  descriptionEn: z.string().max(5000).optional(),
});

function emptyToNull(value: string) {
  return value.trim() ? value : null;
}

function normalizeVariants(values: ProductFormValues) {
  if (values.type === "ORIGINAL") {
    const first = values.variants[0];
    return [
      {
        size: "Original",
        framed: false,
        priceKr: first?.priceKr ?? 0,
        inStock: first?.inStock ?? true,
        shippingRateId: first?.shippingRateId ?? "",
      },
    ];
  }
  return values.variants;
}

export async function createProduct(values: ProductFormValues) {
  await requireSession();

  const parsed = productSchema.safeParse({
    name: values.name,
    nameEn: values.nameEn,
    slug: values.slug,
    descriptionEn: values.descriptionEn,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Namn och slug krävs." };
  }
  if (normalizeVariants(values).some((variant) => !variant.shippingRateId)) {
    return {
      error:
        "Välj en fraktklass för varje storlek. Skapa en fraktklass under Frakt först om ingen finns än.",
    };
  }

  try {
    await prisma.product.create({
      data: {
        name: values.name,
        nameEn: emptyToNull(values.nameEn),
        slug: values.slug,
        description: values.description,
        descriptionEn: emptyToNull(values.descriptionEn),
        type: values.type,
        status: values.status,
        categories: { connect: values.categoryIds.map((id) => ({ id })) },
        images: {
          create: values.images.map((image, position) => ({
            url: image.url,
            alt: image.alt,
            position,
          })),
        },
        variants: {
          create: normalizeVariants(values).map((variant, sortOrder) => ({
            size: variant.size,
            framed: variant.framed,
            priceOre: Math.round(variant.priceKr * 100),
            inStock: variant.inStock,
            shippingRateId: variant.shippingRateId,
            sortOrder,
          })),
        },
      },
    });
  } catch {
    return {
      error: "Kunde inte skapa produkten. Kontrollera att slugen är unik.",
    };
  }

  revalidatePath("/admin/produkter");
  revalidatePath("/produkter");
}

export async function updateProduct(
  productId: string,
  values: ProductFormValues,
) {
  await requireSession();

  const parsed = productSchema.safeParse({
    name: values.name,
    nameEn: values.nameEn,
    slug: values.slug,
    descriptionEn: values.descriptionEn,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Namn och slug krävs." };
  }
  if (normalizeVariants(values).some((variant) => !variant.shippingRateId)) {
    return {
      error:
        "Välj en fraktklass för varje storlek. Skapa en fraktklass under Frakt först om ingen finns än.",
    };
  }

  try {
    await prisma.$transaction([
      prisma.product.update({
        where: { id: productId },
        data: {
          name: values.name,
          nameEn: emptyToNull(values.nameEn),
          slug: values.slug,
          description: values.description,
          descriptionEn: emptyToNull(values.descriptionEn),
          type: values.type,
          status: values.status,
          categories: { set: values.categoryIds.map((id) => ({ id })) },
        },
      }),
      prisma.productImage.deleteMany({ where: { productId } }),
      prisma.productImage.createMany({
        data: values.images.map((image, position) => ({
          productId,
          url: image.url,
          alt: image.alt,
          position,
        })),
      }),
      prisma.productVariant.deleteMany({ where: { productId } }),
      prisma.productVariant.createMany({
        data: normalizeVariants(values).map((variant, sortOrder) => ({
          productId,
          size: variant.size,
          framed: variant.framed,
          priceOre: Math.round(variant.priceKr * 100),
          inStock: variant.inStock,
          shippingRateId: variant.shippingRateId,
          sortOrder,
        })),
      }),
    ]);
  } catch {
    return {
      error: "Kunde inte spara produkten. Kontrollera att slugen är unik.",
    };
  }

  revalidatePath("/admin/produkter");
  revalidatePath("/produkter");
  revalidatePath(`/produkter/${values.slug}`);
}

export async function setProductStatus(
  productId: string,
  status: "DRAFT" | "ACTIVE",
) {
  await requireSession();
  await prisma.product.update({ where: { id: productId }, data: { status } });
  revalidatePath("/admin/produkter");
  revalidatePath("/produkter");
}

export async function deleteProduct(productId: string) {
  await requireSession();
  const product = await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/admin/produkter");
  revalidatePath("/produkter");
  revalidatePath(`/produkter/${product.slug}`);
}
