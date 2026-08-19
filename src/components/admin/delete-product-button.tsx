"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { deleteProduct } from "@/app/admin/(protected)/produkter/actions";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  // Returner en knapp som användaren kan klicka på för att ta bort en produkt.
  // När användaren klickar på knappen, visas en bekräftelsedialog som frågar
  // om de verkligen vill ta bort produkten. Om användaren bekräftar,
  // anropas deleteProduct-funktionen för att ta bort produkten från databasen.
  // Under tiden som produkten tas bort, ändras knappens text till
  // "Tar bort…" och knappen inaktiveras. Om borttagningen lyckas,
  // visas ett meddelande som bekräftar att produkten har tagits bort och sidan uppdateras.
  // Om borttagningen misslyckas, visas ett felmeddelande och knappen återställs till sitt ursprungliga tillstånd.
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={deleting}
      onClick={async () => {
        if (!confirm(`Ta bort "${productName}"? Detta går inte att ångra.`))
          return;
        setDeleting(true);
        try {
          await deleteProduct(productId);
          toast.success("Produkten togs bort");
          router.refresh();
        } catch {
          toast.error("Kunde inte ta bort produkten");
          setDeleting(false);
        }
      }}
    >
      {deleting ? "Tar bort…" : "Ta bort"}
    </Button>
  );
}
