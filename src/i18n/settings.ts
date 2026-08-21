export const fallbackLng = "sv";
export const languages = [fallbackLng, "en"] as const;
export type Language = (typeof languages)[number];
export const cookieName = "i18next";
export const defaultNS = "common";

export function isLanguage(value: string): value is Language {
  return (languages as readonly string[]).includes(value);
}

// Next.js typegen typar alltid dynamiska segment som `string` (kan inte
// härleda unionen från generateStaticParams), så page/layout-props måste
// deklareras med `string` och sedan smalnas av här för att undvika en
// strukturell typkonflikt mot Next.js egna genererade LayoutProps/PageProps.
export function resolveLng(value: string): Language {
  return isLanguage(value) ? value : fallbackLng;
}

export function getOptions(
  lng: Language = fallbackLng,
  ns: string | string[] = defaultNS,
) {
  return {
    supportedLngs: languages,
    fallbackLng,
    lng,
    fallbackNS: defaultNS,
    defaultNS,
    ns,
    interpolation: { escapeValue: false },
  };
}
