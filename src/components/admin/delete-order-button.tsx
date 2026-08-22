"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { deleteOrder } from "@/app/admin/(protected)/bestallningar/actions";
import { Button } from "@/components/ui/button";

export function DeleteOrderButton({
  orderId,
  orderNumber,
}: {
  orderId: string;
  orderNumber: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={deleting}
      onClick={async () => {
        if (!confirm(`Ta bort order ${orderNumber}? Detta går inte att ångra.`))
          return;
        setDeleting(true);
        const result = await deleteOrder(orderId);
        if (result?.error) {
          toast.error(result.error);
          setDeleting(false);
          return;
        }
        toast.success("Ordern togs bort");
        router.push("/admin/bestallningar");
        router.refresh();
      }}
    >
      {deleting ? "Tar bort…" : "Ta bort order"}
    </Button>
  );
}
