"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { updateOrderStatus } from "@/app/admin/(protected)/bestallningar/actions";

export function OrderStatusForm({
  orderId,
  status,
  trackingNumber,
}: {
  orderId: string;
  status: string;
  trackingNumber: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function submit(form: HTMLFormElement) {
    setSubmitting(true);
    const result = await updateOrderStatus(orderId, new FormData(form));
    if (result?.error) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }
    toast.success("Orderstatus uppdaterad");
    router.refresh();
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(event.currentTarget);
      }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="trackingNumber">Spårningsnummer</Label>
        <Input
          id="trackingNumber"
          name="trackingNumber"
          defaultValue={trackingNumber}
          placeholder="Valfritt"
          className="max-w-xs"
        />
        <p className="text-xs text-muted-foreground">
          Skickas med i mejlet till kunden när status sätts till
          &quot;Skickad&quot;.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <select
          name="status"
          defaultValue={status}
          disabled={submitting}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
        >
          <option value="NEW">Ny</option>
          <option value="PROCESSING">Behandlas</option>
          <option value="SHIPPED">Skickad</option>
          <option value="CANCELLED">Avbruten</option>
        </select>
        <Button
          type="submit"
          disabled={submitting}
          variant="outline"
          size="sm"
        >
          {submitting ? "Sparar…" : "Uppdatera"}
        </Button>
      </div>
    </form>
  );
}
