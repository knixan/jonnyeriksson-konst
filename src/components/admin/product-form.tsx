"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  FormProvider,
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
  type Control,
} from "react-hook-form";
import { toast } from "sonner";

/* form för produkter, med fält för namn, slug, beskrivning, typ, status, kategorier,
bilder och varianter (storlek, pris, i lager, fraktklass) */

import {
  ImageUploader,
  type UploadedImage,
} from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ProductFormValues = {
  name: string;
  nameEn: string;
  slug: string;
  description: string;
  descriptionEn: string;
  type: "ORIGINAL" | "PRINT";
  status: "DRAFT" | "ACTIVE";
  categoryIds: string[];
  images: UploadedImage[];
  variants: {
    id?: string;
    size: string;
    framed: boolean;
    priceKr: number;
    inStock: boolean;
    shippingRateId: string;
  }[];
};

export function ProductForm({
  defaultValues,
  categories,
  shippingRates,
  onSubmit,
  submitLabel,
}: {
  defaultValues: ProductFormValues;
  categories: { id: string; name: string }[];
  shippingRates: { id: string; name: string; priceOre: number }[];
  onSubmit: (values: ProductFormValues) => Promise<{ error: string } | void>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<ProductFormValues>({ defaultValues });
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = form;

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "variants",
  });
  const images = useWatch({ control, name: "images" });
  const categoryIds = useWatch({ control, name: "categoryIds" });
  const type = useWatch({ control, name: "type" });

  const typeRegister = register("type");

  const submit = handleSubmit(async (values) => {
    setSubmitting(true);
    const result = await onSubmit(values);
    if (result?.error) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }
    toast.success("Produkt sparad");
    router.push("/admin/produkter");
    router.refresh();
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} className="flex flex-col gap-6">
        {shippingRates.length === 0 ? (
          <p className="rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Du måste skapa minst en fraktklass innan du kan spara produkter.{" "}
            <Link href="/admin/frakt" className="underline">
              Gå till Frakt-inställningarna
            </Link>
            .
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product-name">Namn</Label>
            <Input
              id="product-name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "product-name-error" : undefined}
              {...register("name", { required: true })}
            />
            {errors.name ? (
              <p
                id="product-name-error"
                role="alert"
                className="text-xs text-destructive"
              >
                Ange ett namn
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product-name-en">
              Namn (engelska, valfritt)
            </Label>
            <Input id="product-name-en" {...register("nameEn")} />
            <p className="text-xs text-muted-foreground">
              Visar det svenska namnet på engelska sidor om tomt.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product-slug">Slug (URL)</Label>
            <Input
              id="product-slug"
              {...register("slug", { required: true })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product-type">Typ</Label>
            <select
              id="product-type"
              {...typeRegister}
              onChange={(event) => {
                typeRegister.onChange(event);
                if (event.target.value === "ORIGINAL") {
                  const current = getValues("variants");
                  replace([
                    {
                      size: "Original",
                      framed: false,
                      priceKr: current[0]?.priceKr ?? 0,
                      inStock: current[0]?.inStock ?? true,
                      shippingRateId:
                        current[0]?.shippingRateId ??
                        shippingRates[0]?.id ??
                        "",
                    },
                  ]);
                }
              }}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
            >
              <option value="PRINT">Print</option>
              <option value="ORIGINAL">Original (1 exemplar)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product-status">Status</Label>
            <select
              id="product-status"
              {...register("status")}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
            >
              <option value="DRAFT">Utkast (dold i butiken)</option>
              <option value="ACTIVE">Publicerad</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Kategorier</Label>
            <div className="flex flex-wrap gap-3 rounded-lg border border-input px-3 py-2">
              {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Inga kategorier skapade än.
                </p>
              ) : (
                categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-1.5 text-sm text-primary"
                  >
                    <Checkbox
                      checked={categoryIds.includes(category.id)}
                      onCheckedChange={(checked) =>
                        setValue(
                          "categoryIds",
                          checked
                            ? [...categoryIds, category.id]
                            : categoryIds.filter((id) => id !== category.id),
                        )
                      }
                    />
                    {category.name}
                  </label>
                ))
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="product-description">Beskrivning</Label>
            <Textarea
              id="product-description"
              rows={4}
              {...register("description")}
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="product-description-en">
              Beskrivning (engelska, valfritt)
            </Label>
            <Textarea
              id="product-description-en"
              rows={4}
              {...register("descriptionEn")}
            />
            <p className="text-xs text-muted-foreground">
              Visar den svenska beskrivningen på engelska sidor om tom.
            </p>
          </div>
        </div>

        <div>
          <Label>Bilder</Label>
          <div className="mt-2">
            <ImageUploader
              images={images}
              onChange={(next) => setValue("images", next)}
            />
          </div>
        </div>

        {type === "ORIGINAL" ? (
          <OriginalPriceField control={control} shippingRates={shippingRates} />
        ) : (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <Label>Storlekar och priser</Label>
              <Button
                type="button"
                variant="cta"
                size="sm"
                disabled={shippingRates.length === 0}
                onClick={() =>
                  append({
                    size: "",
                    framed: false,
                    priceKr: 0,
                    inStock: true,
                    shippingRateId: shippingRates[0]?.id ?? "",
                  })
                }
              >
                + Lägg till storlek
              </Button>
            </div>
            <p className="mb-2 text-xs text-muted-foreground">
              Varje rad är en storlek/utförande med eget pris i kronor och en
              fraktklass. Klicka &quot;+ Lägg till storlek&quot; för att lägga
              till fler.
            </p>
            <div className="flex flex-col gap-2">
              {fields.map((field, index) => (
                <VariantRow
                  key={field.id}
                  control={control}
                  index={index}
                  shippingRates={shippingRates}
                  onRemove={() => remove(index)}
                />
              ))}
              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Inga storlekar tillagda än — klicka på knappen ovan för att
                  lägga till en storlek och ett pris.
                </p>
              ) : null}
            </div>
          </div>
        )}

        <Button
          type="submit"
          variant="cta"
          size="lg"
          disabled={submitting || shippingRates.length === 0}
          className="w-fit"
        >
          {submitting ? "Sparar…" : submitLabel}
        </Button>
      </form>
    </FormProvider>
  );
}

function OriginalPriceField({
  control,
  shippingRates,
}: {
  control: Control<ProductFormValues>;
  shippingRates: { id: string; name: string; priceOre: number }[];
}) {
  const { register, setValue } = useFormContext<ProductFormValues>();
  const inStock = useWatch({ control, name: "variants.0.inStock" });

  return (
    <div>
      <Label>Pris</Label>
      <p className="mb-2 text-xs text-muted-foreground">
        Originalmålningar finns bara i ett exemplar och har inga
        storleksvarianter.
      </p>
      <div className="flex flex-wrap items-center gap-4 rounded-md border border-border p-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="original-price" className="text-xs">
            Pris (kr)
          </Label>
          <Input
            id="original-price"
            type="number"
            step="1"
            className="w-32"
            {...register("variants.0.priceKr", {
              required: true,
              valueAsNumber: true,
            })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="original-shipping" className="text-xs">
            Frakt
          </Label>
          <select
            id="original-shipping"
            {...register("variants.0.shippingRateId", { required: true })}
            className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            {shippingRates.map((rate) => (
              <option key={rate.id} value={rate.id}>
                {rate.name} ({rate.priceOre / 100} kr)
              </option>
            ))}
          </select>
        </div>
        <label className="mt-5 flex items-center gap-1.5 text-sm text-primary">
          <Checkbox
            checked={inStock}
            onCheckedChange={(checked) =>
              setValue("variants.0.inStock", checked === true)
            }
          />
          Finns kvar
        </label>
      </div>
    </div>
  );
}

function VariantRow({
  control,
  index,
  shippingRates,
  onRemove,
}: {
  control: Control<ProductFormValues>;
  index: number;
  shippingRates: { id: string; name: string; priceOre: number }[];
  onRemove: () => void;
}) {
  const { register, setValue } = useFormContext<ProductFormValues>();
  const inStock = useWatch({ control, name: `variants.${index}.inStock` });

  return (
    <div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-3 rounded-md border border-border p-3">
      <Input
        placeholder="Storlek, t.ex. A4 eller Original"
        {...register(`variants.${index}.size` as const, {
          required: true,
        })}
      />
      <Input
        type="number"
        step="1"
        className="w-24"
        placeholder="Pris (kr)"
        {...register(`variants.${index}.priceKr` as const, {
          required: true,
          valueAsNumber: true,
        })}
      />
      <select
        {...register(`variants.${index}.shippingRateId` as const, {
          required: true,
        })}
        className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
      >
        {shippingRates.map((rate) => (
          <option key={rate.id} value={rate.id}>
            {rate.name} ({rate.priceOre / 100} kr)
          </option>
        ))}
      </select>
      <label className="flex items-center gap-1.5 text-sm text-primary">
        <Checkbox
          checked={inStock}
          onCheckedChange={(checked) =>
            setValue(`variants.${index}.inStock`, checked === true)
          }
        />
        I lager
      </label>
      <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
        Ta bort
      </Button>
    </div>
  );
}
