const currencyFormatter = new Intl.NumberFormat("sv-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
});
// Det här return statement är för att formatera ett pris i öre till svenska kronor med hjälp av Intl.NumberFormat.
// Det returnerar en sträng som representerar priset i SEK utan decimaler.
export function formatPrice(ore: number) {
  return currencyFormatter.format(ore / 100);
}

export function variantLabel(size: string, framed: boolean) {
  return framed ? `${size}, inramad` : size;
}

// Pris att visa för en produkt i listor och på startsidan: lägsta
// variantpriset, med "Från …" (shop.fromPrice) när det finns flera varianter.
// null om produkten saknar varianter.
export function displayPrice(
  variants: { priceOre: number }[],
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  if (!variants.length) return null;
  const lowest = formatPrice(Math.min(...variants.map((v) => v.priceOre)));
  return variants.length > 1 ? t("fromPrice", { price: lowest }) : lowest;
}
