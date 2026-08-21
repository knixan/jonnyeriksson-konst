import { PortableText } from "@portabletext/react";
import Image from "next/image";

import { getT } from "@/i18n/server";
import type { Language } from "@/i18n/settings";
import { localizedField } from "@/lib/localized";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";
/* Det här return statement är för att rendera en sektion på hemsidan som presenterar konstnären.
Sektionen innehåller en bild av konstnären, en rubrik och en beskrivning.
Om det inte finns någon bild, rubrik eller beskrivning i inställningarna, används standardvärden.
Bilden är responsiv och anpassar sig efter skärmstorleken.
Rubriken och beskrivningen visas bredvid bilden på större skärmar och under bilden på mindre skärmar. */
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
    <section id="om-konstnaren" className="bg-secondary">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:grid-cols-2 sm:items-center">
        {about?.image ? (
          <div className="relative aspect-4/5 overflow-hidden rounded-lg">
            <Image
              src={urlFor(about.image).width(900).height(1125).url()}
              alt={heading}
              fill
              sizes="(min-width: 640px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
        <div>
          <h2 className="text-4xl text-foreground">{heading}</h2>
          <div className="mt-4 flex flex-col gap-4 text-secondary-foreground">
            {body?.length ? (
              <PortableText value={body} />
            ) : (
              <p>{t("about.body")}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
