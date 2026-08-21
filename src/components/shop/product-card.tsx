import Image from "next/image";
import Link from "next/link";

import type { Language } from "@/i18n/settings";
import { formatPrice } from "@/lib/format";
import { isOptimizableImageUrl } from "@/lib/images";
import { localized } from "@/lib/localized";
import type { getActiveProducts } from "@/lib/products";

type Product = Awaited<ReturnType<typeof getActiveProducts>>[number];

export function ProductCard({
  lng,
  t,
  product,
}: {
  lng: Language;
  t: (key: string, options?: Record<string, unknown>) => string;
  product: Product;
}) {
  const image = product.images[0];
  const prices = product.variants.map((variant) => variant.priceOre);
  const fromPrice = prices.length ? Math.min(...prices) : null;
  const name = localized(lng, product.name, product.nameEn);
  /* Det här return statement är för att rendera en produktkort som användaren
kan klicka på för att gå till produktens detaljsida. Kortet innehåller en bild av produkten, produktnamnet,
kategorierna och priset (om det finns). Om produkten har flera varianter visas "Från" innan priset.*/
  return (
    <Link
      href={`/${lng}/produkter/${product.slug}`}
      className="group flex flex-col gap-3"
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-card">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? name}
            fill
            unoptimized={!isOptimizableImageUrl(image.url)}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-contain transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {t("noImageYet")}
          </div>
        )}
      </div>
      <div>
        <h3 className="text-lg text-foreground">{name}</h3>
        {product.categories.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {product.categories
              .map((category) => localized(lng, category.name, category.nameEn))
              .join(", ")}
          </p>
        ) : null}
        {fromPrice !== null ? (
          <p className="mt-1 text-sm text-primary">
            {product.variants.length > 1
              ? t("fromPrice", { price: formatPrice(fromPrice) })
              : formatPrice(fromPrice)}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
