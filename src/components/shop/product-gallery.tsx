import Image from "next/image";

import { isOptimizableImageUrl } from "@/lib/images";
/* det här return statement är för att rendera en produktgalleri som visar en
lista med bilder av produkten. Om det inte finns några bilder visas ett meddelande
"Ingen bild ännu". Annars renderas varje bild i en div med en specifik aspektförhållande
och bakgrundsfärg. Den första bilden prioriteras för snabbare laddning.*/
export function ProductGallery({
  images,
  alt,
  t,
}: {
  images: { url: string; alt: string | null }[];
  alt: string;
  t: (key: string) => string;
}) {
  if (!images.length) {
    return (
      <div className="flex aspect-4/5 items-center justify-center rounded-lg bg-card text-sm text-muted-foreground">
        {t("noImageYet")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {images.map((image, index) => (
        <div
          key={image.url}
          className="relative aspect-4/5 overflow-hidden rounded-lg bg-card"
        >
          <Image
            src={image.url}
            alt={image.alt ?? alt}
            fill
            priority={index === 0}
            unoptimized={!isOptimizableImageUrl(image.url)}
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}
