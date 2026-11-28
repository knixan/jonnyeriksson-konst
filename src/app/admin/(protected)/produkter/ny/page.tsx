import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/require-session";

import { createProduct } from "../actions";

export default async function NewProductPage() {
  await requireAdminPage();
  const [categories, shippingRates] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.shippingRate.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, priceOre: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl text-foreground">Ny produkt</h1>
      <ProductForm
        categories={categories}
        shippingRates={shippingRates}
        submitLabel="Skapa produkt"
        defaultValues={{
          name: "",
          nameEn: "",
          description: "",
          descriptionEn: "",
          type: "PRINT",
          status: "DRAFT",
          categoryIds: [],
          images: [],
          variants: [
            {
              size: "",
              framed: false,
              priceKr: 0,
              inStock: true,
              shippingRateId: shippingRates[0]?.id ?? "",
            },
          ],
        }}
        onSubmit={createProduct}
      />
    </div>
  );
}
