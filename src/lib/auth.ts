import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { mailer, sendMailWithRetry } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

/* Det här return statement är för att konfigurera autentisering med Better Auth.
Det använder en Prisma-adapter för att ansluta till en PostgreSQL-databas och hämtar konfigurationsvärden från miljövariabler.
Autentisering med e-post och lösenord är aktiverad, men registrering av nya användare är inaktiverad. */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  // Explicit påslaget (annars bara på i produktion baserat på NODE_ENV).
  // better-auth har redan strikta inbyggda specialregler för /sign-in* (3/10s)
  // och /request-password-reset (3/60s) — inget adminkonto-bruteforce-skydd
  // saknas, men det ska inte vara implicit.
  rateLimit: {
    enabled: true,
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    sendResetPassword: async ({ user, url }) => {
      if (!mailer) {
        console.error(
          "Kan inte skicka återställningsmejl: SMTP är inte konfigurerat.",
        );
        return;
      }
      await sendMailWithRetry(
        {
          from: process.env.SMTP_USER,
          to: user.email,
          subject: "Återställ ditt lösenord – jonnyeriksson.art",
          text: `Klicka på länken för att återställa ditt lösenord:\n\n${url}\n\nOm du inte begärde detta kan du ignorera det här mejlet.`,
        },
        { logLabel: "återställningsmejl" },
      );
    },
  },
});
