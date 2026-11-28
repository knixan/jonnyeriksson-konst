import { DeleteShippingRateButton } from "@/components/admin/delete-shipping-rate-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/require-session";

import {
  createShippingRate,
  updateShippingRate,
  updateShippingSettings,
} from "./actions";
// Den här sidan är skyddad och kräver att användaren är inloggad.
// Om användaren inte är inloggad kommer de att omdirigeras till inloggningssidan.
export default async function AdminShippingPage() {
  await requireAdminPage();
  const [settings, shippingRates] = await Promise.all([
    prisma.shippingSettings.findUnique({ where: { id: 1 } }),
    prisma.shippingRate.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="flex max-w-2xl flex-col gap-10">
      <div>
        <h1 className="text-3xl text-foreground">Frakt</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Varje storleksvariant kopplas till en fraktklass i produktformuläret.
          Innehåller en beställning flera fraktklasser tas bara den dyraste —
          allt skickas i samma paket.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Label>Fraktklasser</Label>
        <div className="flex flex-col divide-y divide-border rounded-md border border-border">
          {shippingRates.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              Inga fraktklasser skapade än.
            </p>
          ) : (
            shippingRates.map((rate) => (
              <form
                key={rate.id}
                action={updateShippingRate.bind(null, rate.id)}
                className="flex flex-wrap items-end gap-3 p-4"
              >
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`name-${rate.id}`} className="text-xs">
                    Namn
                  </Label>
                  <Input
                    id={`name-${rate.id}`}
                    name="name"
                    defaultValue={rate.name}
                    required
                    className="w-40"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`price-${rate.id}`} className="text-xs">
                    Pris (kr)
                  </Label>
                  <Input
                    id={`price-${rate.id}`}
                    name="priceKr"
                    type="number"
                    step="1"
                    min="0"
                    defaultValue={rate.priceOre / 100}
                    required
                    className="w-24"
                  />
                </div>
                <Button type="submit" variant="outline" size="sm">
                  Spara
                </Button>
                <DeleteShippingRateButton
                  rateId={rate.id}
                  rateName={rate.name}
                />
              </form>
            ))
          )}
        </div>

        <form
          action={createShippingRate}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-name">Ny fraktklass</Label>
            <Input
              id="new-name"
              name="name"
              placeholder="t.ex. A3 / A2"
              required
              className="w-40"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-price">Pris (kr)</Label>
            <Input
              id="new-price"
              name="priceKr"
              type="number"
              step="1"
              min="0"
              defaultValue={0}
              required
              className="w-24"
            />
          </div>
          <Button type="submit" variant="cta" size="sm">
            Lägg till
          </Button>
        </form>
      </div>

      <div className="flex flex-col gap-4">
        <Label>Fri frakt</Label>
        <form action={updateShippingSettings} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="freeShippingThresholdKr">
              Fri frakt över (kr, valfritt)
            </Label>
            <Input
              id="freeShippingThresholdKr"
              name="freeShippingThresholdKr"
              type="number"
              step="1"
              min="0"
              defaultValue={
                settings?.freeShippingThresholdOre != null
                  ? settings.freeShippingThresholdOre / 100
                  : ""
              }
              className="w-40"
            />
          </div>
          <Button type="submit" variant="cta" className="w-fit">
            Spara
          </Button>
        </form>
      </div>
    </div>
  );
}
