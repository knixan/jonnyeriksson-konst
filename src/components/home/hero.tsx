import Image from "next/image";
import Link from "next/link";

import { BrushStroke, buttonVariants } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import type { Language } from "@/i18n/settings";
import { localizedField } from "@/lib/localized";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";

export async function Hero({ lng }: { lng: Language }) {
  const [{ data }, t] = await Promise.all([
    sanityFetch({ query: SITE_SETTINGS_QUERY }),
    getT(lng, "home"),
  ]);
  const settings = data as SiteSettings | null;
  const hero = settings?.hero;
  const imageUrl = hero?.image
    ? urlFor(hero.image).width(1920).height(1200).url()
    : "/hero.png";
  const eyebrow = localizedField(lng, hero?.eyebrow);
  const heading = localizedField(lng, hero?.heading);
  const subheading = localizedField(lng, hero?.subheading);
  /* Det här return statement är för att rendera en hero-sektion på hemsidan som innehåller en bakgrundsbild, en rubrik, en underrubrik och en knapp.
Om det inte finns någon bild, rubrik eller underrubrik i inställningarna, används standardvärden.
Bakgrundsbilden är responsiv och anpassar sig efter skärmstorleken.
Rubriken och underrubriken visas ovanpå bilden, och knappen leder användaren till sidan /produkter. */
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0">
        <Image
          src={imageUrl}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/60 to-background/10" />
      </div>
      <div className="relative mx-auto flex min-h-[85vh] max-w-6xl flex-col justify-center px-6 pt-32 pb-24 sm:pt-24">
        <p className="text-xs tracking-[0.2em] text-accent uppercase">
          {eyebrow || t("hero.eyebrow")}
        </p>
        <h1 className="mt-4 max-w-xl text-5xl text-foreground sm:text-6xl">
          {heading || t("hero.heading")}
        </h1>
        <p className="mt-6 max-w-md text-muted-foreground">
          {subheading || t("hero.subheading")}
        </p>
        <Link
          href={`/${lng}/produkter`}
          className={buttonVariants({
            variant: "brush",
            className:
              "mt-8 h-auto w-fit gap-2 px-9 py-5 text-sm tracking-wide uppercase",
          })}
        >
          <BrushStroke />
          <span>{t("hero.cta")}</span>
          <span aria-hidden className="text-xl font-light">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
