import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "@/lib/prisma";

/* Det här return statement är för att konfigurera autentisering med Better Auth.
Det använder en Prisma-adapter för att ansluta till en PostgreSQL-databas och hämtar konfigurationsvärden från miljövariabler.
Autentisering med e-post och lösenord är aktiverad, men registrering av nya användare är inaktiverad. */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
});
