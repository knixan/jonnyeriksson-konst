import Image from "next/image";
import Link from "next/link";

import { PaintSwatches, Tape } from "@/components/home/art-decor";
import type { Language } from "@/i18n/settings";
import { displayPrice } from "@/lib/format";
import { isOptimizableImageUrl } from "@/lib/images";
import { localized } from "@/lib/localized";
import type { getLatestProducts } from "@/lib/products";

type Product = Awaited<ReturnType<typeof getLatestProducts>>[number];
type TFn = (key: string, options?: Record<string, unknown>) => string;

/* "Senaste verket" som en redaktionell gallerilayout i stället för
produktkort: det nyaste verket stort, inramat som en fysisk tavla med skugga,
med ett salviagrönt färgfält, rivet papper, tejp och färgprover bakom.
Produktuppgifterna (namn, original/print, pris från databasen) står till
vänster. Under: en diskret rad med upp till tre verk till och "Visa alla".
Bilden visas i sina egna proportioner – konstverk beskärs inte. */
export function FeaturedArtwork({
  lng,
  t,
  tShop,
  products,
}: {
  lng: Language;
  t: TFn;
  tShop: TFn;
  products: Product[];
}) {
  const [featured, ...more] = products;

  if (!featured) {
    return (
      <section className="paper -mt-5.5 bg-background">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <p className="text-muted-foreground">{tShop("noProductsFound")}</p>
        </div>
      </section>
    );
  }

  const href = `/${lng}/produkter/${featured.slug}`;
  const name = localized(lng, featured.name, featured.nameEn);
  const image = featured.images[0];
  const price = displayPrice(featured.variants, tShop);

  return (
    <section className="paper relative -mt-5.5 overflow-x-clip bg-background">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="reveal order-2 lg:order-1">
            <p className="text-[0.7rem] font-semibold tracking-[0.32em] text-accent uppercase">
              {t("latestArtwork")}
            </p>
            <span className="brush-line mt-3 w-20" aria-hidden="true" />
            <h2 className="mt-7 text-4xl leading-[1.05] text-balance text-foreground sm:text-5xl">
              <Link href={href} className="ink-link">
                {name}
              </Link>
            </h2>
            <p className="mt-6 inline-block bg-secondary px-3 py-1 text-[0.7rem] tracking-[0.28em] text-foreground uppercase">
              {t(`type.${featured.type}`)}
            </p>
            <div className="mt-5 flex items-center gap-8">
              {price ? (
                <p className="font-heading text-3xl text-foreground">{price}</p>
              ) : null}
              <Link
                href={href}
                aria-label={t("viewArtwork", { name })}
                className="group flex size-14 items-center justify-center rounded-full bg-cta text-2xl text-cta-foreground transition-colors duration-300 hover:bg-cta-hover"
              >
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="reveal relative order-1 mx-auto w-full max-w-lg lg:order-2 lg:max-w-none">
            {/* Lager bakom tavlan: salviagrönt färgfält och ett rivet papper. */}
            <span
              aria-hidden="true"
              className="paint-patch absolute -top-8 -right-3 h-[88%] w-[58%] bg-sage/60 sm:-right-8"
            />
            <span
              aria-hidden="true"
              className="paper torn-all absolute -bottom-8 -left-4 h-2/5 w-1/2 -rotate-3 bg-card sm:-left-10"
            />
            <Link
              href={href}
              tabIndex={-1}
              className="group relative mx-auto block w-[88%] rotate-[0.8deg]"
            >
              <div className="art-frame lift">
                {image ? (
                  <Image
                    src={image.url}
                    alt={image.alt ?? name}
                    width={1200}
                    height={900}
                    unoptimized={!isOptimizableImageUrl(image.url)}
                    sizes="(min-width: 1024px) 560px, 88vw"
                    className="block h-auto max-h-[75vh] w-full bg-card object-contain"
                  />
                ) : (
                  <div className="flex aspect-4/3 items-center justify-center bg-card text-sm text-muted-foreground">
                    {tShop("noImageYet")}
                  </div>
                )}
              </div>
            </Link>
            <Tape className="absolute -top-2 left-[14%] -rotate-12" />
            <PaintSwatches className="absolute right-[6%] -bottom-7" />
          </div>
        </div>

        <div className="reveal mt-24 border-t border-foreground/15 pt-10">
          <div className="flex items-baseline justify-between gap-4">
            {more.length ? (
              <h3 className="font-heading text-2xl text-foreground italic sm:text-3xl">
                {t("moreArtwork")}
              </h3>
            ) : (
              <span />
            )}
            <Link
              href={`/${lng}/produkter`}
              className="ink-link shrink-0 py-2 font-heading text-lg text-foreground italic"
            >
              {t("viewAll")} <span aria-hidden="true">→</span>
            </Link>
          </div>
          {more.length ? (
            <ul className="mt-8 grid grid-cols-1 gap-10 min-[420px]:grid-cols-3 min-[420px]:gap-5 sm:gap-10">
              {more.map((product) => (
                <li key={product.id}>
                  <SmallArtwork lng={lng} tShop={tShop} product={product} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function SmallArtwork({
  lng,
  tShop,
  product,
}: {
  lng: Language;
  tShop: TFn;
  product: Product;
}) {
  const name = localized(lng, product.name, product.nameEn);
  const image = product.images[0];
  const price = displayPrice(product.variants, tShop);

  return (
    <Link href={`/${lng}/produkter/${product.slug}`} className="group block">
      <div className="lift relative aspect-square bg-card p-3 shadow-[0_18px_30px_-20px_var(--foreground)]">
        {image ? (
          <div className="relative size-full">
            <Image
              src={image.url}
              alt={image.alt ?? name}
              fill
              unoptimized={!isOptimizableImageUrl(image.url)}
              sizes="(min-width: 1024px) 340px, (min-width: 420px) 30vw, 90vw"
              className="object-contain"
            />
          </div>
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
            {tShop("noImageYet")}
          </div>
        )}
      </div>
      <p className="mt-4 font-heading text-lg leading-snug text-foreground italic group-hover:text-accent">
        {name}
      </p>
      {price ? (
        <p className="mt-0.5 text-sm text-muted-foreground">{price}</p>
      ) : null}
    </Link>
  );
}
