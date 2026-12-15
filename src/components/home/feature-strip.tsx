import Image from "next/image";

import { getT } from "@/i18n/server";
import type { Language } from "@/i18n/settings";
import { cn } from "@/lib/utils";

/* Inspirationsremsan: fyra målade ikoner med kursiv text på ett ljust,
pappersliknande band. Bandet skjuter upp under heron exakt lika långt som
herons rivna kant är djup, så att rivningen visar bandet (inte sidans
bakgrund) – och har själv en riven nederkant över nästa sektion. Ikonerna
visas i sina egna målade färger (inga filter) och står tydligt mot den ljusa
bakgrunden. Mobil: 2×2, från surfplatta: en rad med tunna avdelare. */
export async function FeatureStrip({ lng }: { lng: Language }) {
  const t = await getT(lng, "home");
  const features = [
    { icon: "/icon/icon-map-nail.png", label: t("features.places") },
    { icon: "/icon/icon-cup.png", label: t("features.objects") },
    { icon: "/icon/icon-cloude.png", label: t("features.imagination") },
    { icon: "/icon/icon-brush.png", label: t("features.selfTaught") },
  ];

  return (
    <section className="paper torn-bottom relative z-10 -mt-11 bg-muted [--tear:22px]">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 px-4 pt-24 pb-14 sm:grid-cols-4 sm:px-6 sm:pt-28 sm:pb-16">
        {features.map((feature, index) => (
          <li
            key={feature.label}
            className="reveal relative flex flex-col items-center gap-3 px-3 text-center"
          >
            {/* Avdelare före varje kolumn utom den första i raden (2 per rad
            på mobil, 4 från surfplatta). */}
            {index > 0 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-4 bottom-4 left-0 w-px bg-foreground/20",
                  index % 2 === 0 && "hidden sm:block",
                )}
              />
            ) : null}
            <Image
              src={feature.icon}
              alt=""
              width={112}
              height={107}
              className="size-14 object-contain sm:size-16"
            />
            <p className="font-heading text-lg leading-snug text-foreground italic sm:text-xl">
              {feature.label}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
