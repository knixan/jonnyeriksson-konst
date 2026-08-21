import { ProductCard } from "@/components/shop/product-card";
import type { Language } from "@/i18n/settings";
import type { getActiveProducts } from "@/lib/products";

type Product = Awaited<ReturnType<typeof getActiveProducts>>;
/* det här return statement är för att rendera en produktgrid som visar en lista med produktkort.
Om det inte finns några produkter visas ett meddelande "Inga konstverk hittades".
Annars renderas varje produkt i en grid-layout med olika kolumnantal beroende på skärmstorlek.*/
export function ProductGrid({
  lng,
  t,
  products,
}: {
  lng: Language;
  t: (key: string, options?: Record<string, unknown>) => string;
  products: Product;
}) {
  if (!products.length) {
    return <p className="text-muted-foreground">{t("noProductsFound")}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} lng={lng} t={t} product={product} />
      ))}
    </div>
  );
}
