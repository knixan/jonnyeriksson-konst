"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { languages } from "@/i18n/settings";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import { slugify } from "@/lib/slug";
import type { ProductFormValues } from "@/components/admin/product-form";

const productSchema = z.object({
  name: z.string().min(1).max(200),
  nameEn: z.string().max(200).optional(),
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

function revalidateProductPaths(...slugs: string[]) {
  revalidatePath("/admin/produkter");
  for (const lng of languages) {
    revalidatePath(`/${lng}/produkter`);
    for (const slug of slugs) {
      revalidatePath(`/${lng}/produkter/${slug}`);
    }
  }
}

export async function createProduct(values: ProductFormValues) {
  await requireSession();

  const parsed = productSchema.safeParse({
    name: values.name,
    nameEn: values.nameEn,
    descriptionEn: values.descriptionEn,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Namn krävs." };
  }
  if (normalizeVariants(values).some((variant) => !variant.shippingRateId)) {
    return {
      error:
        "Välj en fraktklass för varje storlek. Skapa en fraktklass under Frakt först om ingen finns än.",
    };
  }

  // Slugen genereras alltid från namnet — admin redigerar den aldrig direkt,
  // så URL:en matchar alltid titeln (bara a-z/0-9/bindestreck).
  const slug = slugify(values.name);

  try {
    await prisma.product.create({
      data: {
        name: values.name,
        nameEn: emptyToNull(values.nameEn),
        slug,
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
      error:
        "Kunde inte skapa produkten. En annan produkt har redan samma namn/URL.",
    };
  }

  revalidateProductPaths(slug);
}

export async function updateProduct(
  productId: string,
  values: ProductFormValues,
) {
  await requireSession();

  const parsed = productSchema.safeParse({
    name: values.name,
    nameEn: values.nameEn,
    descriptionEn: values.descriptionEn,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Namn krävs." };
  }
  if (normalizeVariants(values).some((variant) => !variant.shippingRateId)) {
    return {
      error:
        "Välj en fraktklass för varje storlek. Skapa en fraktklass under Frakt först om ingen finns än.",
    };
  }

  const existing = await prisma.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });
  const slug = slugify(values.name);

  try {
    await prisma.$transaction([
      prisma.product.update({
        where: { id: productId },
        data: {
          name: values.name,
          nameEn: emptyToNull(values.nameEn),
          slug,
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
      error:
        "Kunde inte spara produkten. En annan produkt har redan samma namn/URL.",
    };
  }

  // Om namnet (och därmed slugen) ändrats måste den gamla URL:en revalideras
  // också, annars kan den fortsätta visa cachad, inaktuell data.
  revalidateProductPaths(
    ...(existing && existing.slug !== slug ? [existing.slug, slug] : [slug]),
  );
}

export async function setProductStatus(
  productId: string,
  status: "DRAFT" | "ACTIVE",
) {
  await requireSession();
  const product = await prisma.product.update({
    where: { id: productId },
    data: { status },
  });
  revalidateProductPaths(product.slug);
}

export async function deleteProduct(productId: string) {
  await requireSession();
  const product = await prisma.product.delete({ where: { id: productId } });
  revalidateProductPaths(product.slug);
}
