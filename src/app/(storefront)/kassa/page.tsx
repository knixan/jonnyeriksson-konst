"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  createOrder,
  getShippingEstimate,
} from "@/app/(storefront)/kassa/actions";
import { useCart } from "@/components/cart/cart-context";
import { FormField } from "@/components/shared/form-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";

/* komponent för kassa-sidan, med formulär för namn, e-post, telefon, adress, postnummer och ort, 
samt en sammanfattning av ordern med delsumma, frakt och totalpris. 
Använder react-hook-form och zod för validering och hantering av formulärdata. 
Vid inskickning skapas en order via createOrder-funktionen och användaren får feedback via toast-meddelanden. 
Fraktkostnaden beräknas via getShippingEstimate-funktionen baserat på varukorgens innehåll. */

const formSchema = z.object({
  name: z.string().min(1, "Ange namn"),
  email: z.email("Ange en giltig e-postadress"),
  phone: z.string().min(1, "Ange telefonnummer"),
  addressLine1: z.string().min(1, "Ange adress"),
  addressLine2: z.string().optional(),
  postalCode: z.string().min(1, "Ange postnummer"),
  city: z.string().min(1, "Ange ort"),
});

type FormValues = z.infer<typeof formSchema>;

export default function CheckoutPage() {
  const { items, subtotalOre } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [shippingOre, setShippingOre] = useState<number | null>(null);
  // Stabil per kassaförsök — skickas med varje anrop så dubbelklick eller en
  // nätverksretry av samma inskickning inte skapar dubbla ordrar/betalningar.
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (!items.length) return;
    let cancelled = false;
    getShippingEstimate(
      items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
      })),
    ).then((result) => {
      if (!cancelled) setShippingOre(result.shippingOre);
    });
    return () => {
      cancelled = true;
    };
  }, [items]);

  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-6 py-24 text-center">
        <h1 className="text-4xl text-foreground">Din varukorg är tom</h1>
        <Link href="/produkter" className={buttonVariants({ variant: "cta" })}>
          Se konstverk
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const result = await createOrder({
        ...values,
        idempotencyKey,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });
      if (result?.error) {
        toast.error(result.error);
        setSubmitting(false);
      }
    } catch (error) {
      unstable_rethrow(error);
      toast.error("Något gick fel. Försök igen.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-6 py-16 sm:grid-cols-[1.2fr_1fr]">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <h1 className="text-4xl text-foreground">Kassa</h1>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField label="Namn" error={errors.name?.message}>
            <Input {...register("name")} />
          </FormField>
          <FormField label="E-post" error={errors.email?.message}>
            <Input type="email" {...register("email")} />
          </FormField>
          <FormField label="Telefon" error={errors.phone?.message}>
            <Input {...register("phone")} />
          </FormField>
          <FormField label="Postnummer" error={errors.postalCode?.message}>
            <Input {...register("postalCode")} />
          </FormField>
          <FormField
            label="Adress"
            error={errors.addressLine1?.message}
            className="sm:col-span-2"
          >
            <Input {...register("addressLine1")} />
          </FormField>
          <FormField label="Adress, rad 2 (valfritt)" className="sm:col-span-2">
            <Input {...register("addressLine2")} />
          </FormField>
          <FormField label="Ort" error={errors.city?.message}>
            <Input {...register("city")} />
          </FormField>
        </div>

        <p className="mt-4 rounded-md bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          Betalning sker säkert via kort (Stripe) i nästa steg.
        </p>

        <Button
          type="submit"
          variant="cta"
          size="lg"
          className="mt-4"
          disabled={submitting}
        >
          {submitting ? "Skickar order…" : "Genomför köp"}
        </Button>
      </form>

      <aside className="flex h-fit flex-col gap-3 rounded-md border border-border p-6">
        <h2 className="text-lg text-foreground">Din order</h2>
        {items.map((item) => (
          <div key={item.variantId} className="flex justify-between text-sm">
            <span className="text-primary">
              {item.productName} ({item.variantLabel}) × {item.quantity}
            </span>
            <span className="text-foreground">
              {formatPrice(item.priceOre * item.quantity)}
            </span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-border pt-3 text-sm text-muted-foreground">
          <span>Delsumma</span>
          <span>{formatPrice(subtotalOre)}</span>
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Frakt</span>
          <span>
            {shippingOre === null
              ? "Beräknar…"
              : shippingOre === 0
                ? "Fri frakt"
                : formatPrice(shippingOre)}
          </span>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-lg">
          <span className="text-primary">Totalt</span>
          <span className="text-foreground">
            {formatPrice(subtotalOre + (shippingOre ?? 0))}
          </span>
        </div>
      </aside>
    </div>
  );
}
