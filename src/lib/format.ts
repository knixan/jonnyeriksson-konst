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
