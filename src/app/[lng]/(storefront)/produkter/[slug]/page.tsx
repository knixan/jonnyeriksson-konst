import { notFound } from "next/navigation";

import { ProductGallery } from "@/components/shop/product-gallery";
import { VariantSelector } from "@/components/shop/variant-selector";
import { getT } from "@/i18n/server";
import { resolveLng } from "@/i18n/settings";
import { localized } from "@/lib/localized";
import { getProductBySlug } from "@/lib/products";

/* komponent för produktsidan, som visar produktens bilder, namn, beskrivning, kategorier och varianter.
Använder getProductBySlug-funktionen för att hämta produktdata baserat på slug-parametern. Om produkten inte hittas visas en 404-sida. */
export default async function ProductPage({
  params,
}: {
  params: Promise<{ lng: string; slug: string }>;
}) {
  const { lng: rawLng, slug } = await params;
  const lng = resolveLng(rawLng);
  const [product, t] = await Promise.all([
    getProductBySlug(slug),
    getT(lng, "shop"),
  ]);

  if (!product) {
    notFound();
  }

  const name = localized(lng, product.name, product.nameEn);
  const description = localized(
    lng,
    product.description,
    product.descriptionEn,
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2">
      <ProductGallery images={product.images} alt={name} t={t} />
      <div>
        {product.categories.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {product.categories
              .map((category) => localized(lng, category.name, category.nameEn))
              .join(", ")}
          </p>
        ) : null}
        <h1 className="mt-1 text-4xl text-foreground">{name}</h1>
        <p className="mt-4 text-secondary-foreground">{description}</p>

        <div className="mt-8">
          <VariantSelector
            productSlug={product.slug}
            productName={name}
            imageUrl={product.images[0]?.url}
            variants={product.variants}
          />
        </div>
      </div>
    </div>
  );
}
