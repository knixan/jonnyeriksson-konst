import { AboutSection } from "@/components/home/about-section";
import { FeatureStrip } from "@/components/home/feature-strip";
import { FeaturedArtwork } from "@/components/home/featured-artwork";
import { Hero } from "@/components/home/hero";
import { getT } from "@/i18n/server";
import { resolveLng } from "@/i18n/settings";
import { getLatestProducts } from "@/lib/products";

/* Startsidan: hero med målningen, inspirationsremsan, senaste verket (ett
stort + tre till) och om konstnären. Sektionerna går över i varandra med
rivna papperskanter. Produkterna och priserna kommer från databasen. */
export default async function Home({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const lng = resolveLng((await params).lng);
  const [products, t, tShop] = await Promise.all([
    getLatestProducts(4),
    getT(lng, "home"),
    getT(lng, "shop"),
  ]);

  return (
    <>
      <Hero lng={lng} />
      <FeatureStrip lng={lng} />
      <FeaturedArtwork lng={lng} t={t} tShop={tShop} products={products} />
      <AboutSection lng={lng} />
    </>
  );
}
