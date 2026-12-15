import { PortableText } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";

import { BrushSwash, PaintSmear } from "@/components/home/art-decor";
import { BrushStroke, buttonVariants } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import type { Language } from "@/i18n/settings";
import { localizedField } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";

/* Om konstnären – som att kliva in i ateljén. Fotot (från Sanity) har rivna
papperskanter runt om och ligger lätt snett, texten står bredvid med stor
rubrik och ett målat drag under. Diskreta penseldrag i salvia och ockra i
bakgrunden. Sektionen ligger på ett ljust papper med riven överkant mot
sektionen ovanför. Utan foto visas bara texten. */
export async function AboutSection({ lng }: { lng: Language }) {
  const [{ data }, t] = await Promise.all([
    sanityFetch({ query: SITE_SETTINGS_QUERY }),
    getT(lng, "home"),
  ]);
  const settings = data as SiteSettings | null;
  const about = settings?.about;
  const heading = localizedField(lng, about?.heading) || t("about.heading");
  const body = localizedField(lng, about?.body);

  return (
    <section
      id="om-konstnaren"
      className="paper torn-top relative z-10 -mt-6.5 scroll-mt-24 overflow-x-clip bg-muted [--tear:26px]"
    >
      <PaintSmear className="brush-drift absolute top-16 -right-14 w-72 fill-sage opacity-60" />
      <BrushSwash className="absolute -bottom-4 left-[42%] hidden w-48 rotate-180 fill-ochre opacity-40 lg:block" />

      <div
        className={cn(
          "relative mx-auto grid max-w-6xl gap-12 px-5 pt-24 pb-28 sm:px-8 lg:items-center lg:gap-20 lg:pt-28 lg:pb-32",
          about?.image && "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
        )}
      >
        {about?.image ? (
          <div className="reveal relative mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none">
            <span
              aria-hidden="true"
              className="paint-patch absolute -top-5 -left-5 h-2/3 w-2/3 bg-ochre/25"
            />
            <div className="torn-all relative aspect-4/5 -rotate-2">
              <Image
                src={urlFor(about.image).width(900).height(1125).url()}
                alt={heading}
                fill
                sizes="(min-width: 1024px) 440px, (min-width: 640px) 448px, 90vw"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        <div className={cn("reveal", !about?.image && "max-w-2xl")}>
          <h2 className="text-5xl leading-none text-foreground sm:text-6xl">
            {heading}
          </h2>
          <span className="brush-line mt-6 w-36" aria-hidden="true" />
          <div className="mt-8 flex max-w-xl flex-col gap-4 leading-8 text-foreground">
            {body?.length ? (
              <PortableText value={body} />
            ) : (
              <p>{t("about.body")}</p>
            )}
          </div>
          <Link
            href={`/${lng}/kontakt`}
            className={buttonVariants({
              variant: "brush",
              className:
                "mt-10 h-auto min-h-14 w-fit gap-3 px-9 py-4 font-heading text-xl tracking-normal normal-case italic",
            })}
          >
            <BrushStroke />
            <span>{t("about.contact")}</span>
            <span
              aria-hidden="true"
              className="text-2xl font-light transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
