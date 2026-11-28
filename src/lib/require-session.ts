import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

// Cachad per request, så att layouten och sidan delar samma sessionsuppslag.
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

// För server actions: kastar om ingen admin är inloggad.
export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

// För admin-sidor: varje sida måste kontrollera sessionen själv. Layouten
// räcker inte – Next kan rendera en sida utan dess layout (partiell
// rendering), och sidan hamnar då i RSC-svaret med kunddata och allt.
// proxy.ts kollar bara att en cookie finns, inte att den är giltig.
export async function requireAdminPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
