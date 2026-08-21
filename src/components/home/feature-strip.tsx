import Image from "next/image";

import { getT } from "@/i18n/server";
import type { Language } from "@/i18n/settings";
/* Det här return statement är för att rendera en sektion på hemsidan som visar upp olika funktioner eller egenskaper hos konstnären och deras konstverk.
Sektionen innehåller en bakgrundsfärg och en grid-layout som anpassar sig efter skärmstorleken.
Varje funktion representeras av en ikon och en etikett som visas bredvid eller under ikonen beroende på skärmstorleken. */
export async function FeatureStrip({ lng }: { lng: Language }) {
  const t = await getT(lng, "home");
  const features = [
    { icon: "/icon/icon-map-nail.png", label: t("features.places") },
    { icon: "/icon/icon-cup.png", label: t("features.objects") },
    { icon: "/icon/icon-cloude.png", label: t("features.imagination") },
    { icon: "/icon/icon-brush.png", label: t("features.selfTaught") },
  ];

  return (
    <section className="bg-secondary">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-6 sm:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.label}
            className="flex items-center gap-3 sm:flex-col sm:text-center"
          >
            <Image
              src={feature.icon}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="size-10"
            />
            <p className="text-sm text-secondary-foreground">{feature.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
