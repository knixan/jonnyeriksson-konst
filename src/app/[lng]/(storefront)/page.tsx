import Link from "next/link";

import { AboutSection } from "@/components/home/about-section";
import { FeatureStrip } from "@/components/home/feature-strip";
import { Hero } from "@/components/home/hero";
import { ProductGrid } from "@/components/shop/product-grid";
import { getT } from "@/i18n/server";
import { resolveLng } from "@/i18n/settings";
import { getLatestProducts } from "@/lib/products";

/* komponent för startsidan, som visar en hero-sektion, en feature-strip, en lista över de senaste produkterna och en about-sektion.
Använder getLatestProducts-funktionen för att hämta de senaste produkterna som ska visas i produktgalleriet. */
export default async function Home({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const lng = resolveLng((await params).lng);
  const [products, t, tShop] = await Promise.all([
    getLatestProducts(8),
    getT(lng, "home"),
    getT(lng, "shop"),
  ]);

  return (
    <>
      <Hero lng={lng} />
      <FeatureStrip lng={lng} />
      <section className="bg-card">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="text-4xl text-foreground">
              {t("latestArtwork")}
            </h2>
            <Link
              href={`/${lng}/produkter`}
              className="text-sm text-primary hover:text-accent"
            >
              {t("viewAll")} →
            </Link>
          </div>
          <ProductGrid lng={lng} t={tShop} products={products} />
        </div>
      </section>
      <AboutSection lng={lng} />
    </>
  );
}
