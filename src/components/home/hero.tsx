import Image from "next/image";
import Link from "next/link";

import { BrushSwash, PaintSmear } from "@/components/home/art-decor";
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
  /* Hero med konstnärens målning (från Sanity, annars /hero.png).
Mobil och surfplatta: texten överst på papper, målningen under med en mjuk
övergång uppåt. Dator: målningen breder ut sig över högra ~2/3 och tonas bara
ut mot textsidan – inget vitt filter över hela bilden. Nederkanten är riven
(.torn-bottom) och går över i inspirationsremsan. Bilden rör sig lite
långsammare än sidan vid scroll (.parallax), om besökaren inte valt mindre
rörelse. */
  return (
    <section className="paper torn-bottom relative z-20 overflow-hidden bg-background [--tear:44px] lg:flex lg:min-h-[640px] lg:items-center xl:min-h-[700px]">
      <BrushSwash className="brush-drift absolute -top-2 -left-10 w-44 fill-ochre opacity-70 sm:w-56" />
      <PaintSmear className="absolute bottom-10 -left-16 hidden w-64 fill-sage lg:block" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-8 pb-10 sm:px-8 sm:pt-12 lg:px-12 lg:py-24">
        <div className="reveal max-w-md lg:max-w-[27rem]">
          <p className="text-[0.7rem] font-semibold tracking-[0.3em] text-accent uppercase">
            {eyebrow || t("hero.eyebrow")}
          </p>
          <h1 className="mt-5 text-[3.4rem] leading-[0.92] font-normal text-balance text-foreground sm:text-7xl xl:text-[5.6rem]">
            {heading || t("hero.heading")}
          </h1>
          <span className="brush-line mt-6 w-32" aria-hidden="true" />
          <p className="mt-6 max-w-sm leading-7 text-foreground">
            {subheading || t("hero.subheading")}
          </p>
          <Link
            href={`/${lng}/produkter`}
            className={buttonVariants({
              variant: "brush",
              className:
                "mt-8 h-auto min-h-14 w-fit gap-3 px-9 py-4 font-heading text-xl tracking-normal normal-case italic",
            })}
          >
            <BrushStroke />
            <span>{t("hero.cta")}</span>
            <span
              aria-hidden="true"
              className="text-2xl font-light transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </div>

      <div className="hero-fade relative h-[22rem] sm:h-[28rem] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[34%] lg:h-auto">
        <div className="parallax absolute inset-x-0 -top-24 bottom-0">
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover object-[50%_60%]"
          />
        </div>
      </div>
    </section>
  );
}
