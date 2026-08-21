import type { Language } from "@/i18n/settings";

// Produkter/kategorier har bara ett fält per text på svenska + ett valfritt
// *En-fält — faller tillbaka på svenska om den engelska översättningen saknas,
// så befintliga produkter/kategorier fungerar utan att behöva fyllas i.
export function localized(
  lng: Language,
  primary: string,
  translated?: string | null,
): string {
  return lng === "en" && translated ? translated : primary;
}

// Sanity-fält lagras som { sv?, en? } — plockar rätt språk, faller tillbaka på
// svenska sedan engelska. Returnerar undefined om inget alls är ifyllt, så
// anropande komponent kan falla tillbaka på sin egen hårdkodade standardtext.
export function localizedField<T>(
  lng: Language,
  field?: { sv?: T; en?: T },
): T | undefined {
  if (!field) return undefined;
  return field[lng] ?? field.sv ?? field.en;
}
