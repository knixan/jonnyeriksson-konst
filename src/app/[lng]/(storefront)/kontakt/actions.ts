"use server";

import { z } from "zod";

import { getT } from "@/i18n/server";
import { languages } from "@/i18n/settings";
import { mailer } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const contactSchema = z.object({
  lng: z.enum(languages),
  name: z.string().min(1).max(100),
  email: z.email(),
  message: z.string().min(1).max(5000),
});
/* valideringsschema för kontaktformuläret, med fält för namn, e-post och meddelande.
Använder zod för att säkerställa att alla fält är ifyllda och att e-postadressen är giltig. */
export type ContactInput = z.infer<typeof contactSchema>;

type ActionResult = { error: string } | { success: true };

export async function sendContactMessage(
  input: ContactInput,
): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const t = await getT(input.lng ?? "sv", "contact");
    return { error: t("errors.fillRequired") };
  }
  const { name, email, message, lng } = parsed.data;
  const t = await getT(lng, "contact");

  // Best-effort skydd mot spam mot inkorgen — se lib/rate-limit.ts.
  const ip = await getClientIp();
  if (!checkRateLimit(`contact:${ip}`, 5, 15 * 60_000)) {
    return { error: t("errors.tooManyRequests") };
  }

  if (!mailer) {
    return { error: t("errors.notConfigured") };
  }

  const to = process.env.CONTACT_EMAIL_TO || "jonnyeriksson@hotmail.com";

  // Går alltid till sajtägaren på svenska, oavsett vilket språk kunden valt
  // på sidan — mottagaren läser svenska, inte avsändaren.
  try {
    await mailer.sendMail({
      from: process.env.SMTP_USER,
      to,
      replyTo: email,
      subject: `Nytt meddelande från ${name} (jonnyeriksson.art)`,
      text: `Namn: ${name}\nE-post: ${email}\n\n${message}`,
    });
  } catch (error) {
    console.error("Kunde inte skicka kontaktformulär-mail:", error);
    return { error: t("errors.sendFailed") };
  }

  return { success: true };
}
