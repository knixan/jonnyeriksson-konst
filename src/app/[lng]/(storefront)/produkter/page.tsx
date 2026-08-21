import { CategoryFilter } from "@/components/shop/category-filter";
import { ProductGrid } from "@/components/shop/product-grid";
import { SearchForm } from "@/components/shop/search-form";
import { getT } from "@/i18n/server";
import { resolveLng } from "@/i18n/settings";
import { getActiveProducts, getCategories } from "@/lib/products";
/* komponent för produktsidan, som visar en lista över produkter med möjlighet att filtrera på kategori,
typ och sökord. Använder getActiveProducts och getCategories-funktionerna för att hämta produkt- och kategoridata. */
export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lng: string }>;
  searchParams: Promise<{ kategori?: string; typ?: string; sok?: string }>;
}) {
  const lng = resolveLng((await params).lng);
  const { kategori, typ, sok } = await searchParams;
  const categorySlug = typeof kategori === "string" ? kategori : undefined;
  const type = typ === "ORIGINAL" || typ === "PRINT" ? typ : undefined;
  const search = typeof sok === "string" && sok.trim() ? sok.trim() : undefined;

  const [products, categories, t] = await Promise.all([
    getActiveProducts(categorySlug, type, search),
    getCategories(),
    getT(lng, "shop"),
  ]);

  const title = search
    ? t("searchResultsFor", { query: search })
    : type === "ORIGINAL"
      ? t("titleOriginals")
      : type === "PRINT"
        ? t("titlePrints")
        : t("title");

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h1 className="text-4xl text-foreground">{title}</h1>
        <SearchForm
          lng={lng}
          initialValue={search}
          redirectParams={{ kategori: categorySlug, typ: type }}
          className="w-full sm:w-64"
        />
      </div>
      <div className="mt-6 mb-10">
        <CategoryFilter
          lng={lng}
          t={t}
          categories={categories}
          activeSlug={categorySlug}
          activeType={type}
        />
      </div>
      <ProductGrid lng={lng} t={t} products={products} />
    </div>
  );
}
