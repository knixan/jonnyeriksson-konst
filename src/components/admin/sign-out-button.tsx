"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  /* Det här return statement är för att rendera en knapp som administratören kan 
klicka på för att logga ut från adminpanelen. 
När knappen klickas, anropas authClient.signOut() för att logga ut användaren, 
och sedan omdirigeras användaren till inloggningssidan (/admin/login) och sidan uppdateras. */
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      Logga ut
    </Button>
  );
}
