"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { deleteShippingRate } from "@/app/admin/(protected)/frakt/actions";
import { Button } from "@/components/ui/button";

export function DeleteShippingRateButton({
  rateId,
  rateName,
}: {
  rateId: string;
  rateName: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  // knapp för att ta bort fraktklass, med bekräftelse och toast-meddelanden  

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={deleting}
      onClick={async () => {
        if (!confirm(`Ta bort fraktklassen "${rateName}"?`)) return;
        setDeleting(true);
        const result = await deleteShippingRate(rateId);
        if (result?.error) {
          toast.error(result.error);
          setDeleting(false);
          return;
        }
        toast.success("Fraktklassen togs bort");
        router.refresh();
      }}
    >
      {deleting ? "Tar bort…" : "Ta bort"}
    </Button>
  );
}
