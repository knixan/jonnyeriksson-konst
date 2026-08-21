import Link from "next/link";

import type { Language } from "@/i18n/settings";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import type { getCategories } from "@/lib/products";

type Category = Awaited<ReturnType<typeof getCategories>>[number];

export function CategoryFilter({
  lng,
  t,
  categories,
  activeSlug,
  activeType,
}: {
  lng: Language;
  t: (key: string) => string;
  categories: Category[];
  activeSlug?: string;
  activeType?: "ORIGINAL" | "PRINT";
}) {
  const typeQuery = activeType ? `typ=${activeType}` : "";
  /* den här return statement är för att rendera en lista med kategorilänkar som användaren kan
klicka på för att filtrera produkter baserat på kategori och typ (om det finns en aktiv typ).
Den använder Next.js Link-komponenten för navigering och cn-funktionen för att hantera CSS-klasser
baserat på om en kategori är aktiv eller inte.*/
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={`/${lng}/produkter${typeQuery ? `?${typeQuery}` : ""}`}
        className={cn(
          "rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent hover:text-accent",
          !activeSlug
            ? "border-cta bg-cta text-cta-foreground"
            : "text-primary",
        )}
      >
        {t("categoryAll")}
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/${lng}/produkter?kategori=${category.slug}${typeQuery ? `&${typeQuery}` : ""}`}
          className={cn(
            "rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent hover:text-accent",
            activeSlug === category.slug
              ? "border-cta bg-cta text-cta-foreground"
              : "text-primary",
          )}
        >
          {localized(lng, category.name, category.nameEn)}
        </Link>
      ))}
    </div>
  );
}
