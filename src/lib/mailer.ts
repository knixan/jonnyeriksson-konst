import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

export const mailer =
  SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: Number(SMTP_PORT) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

/**
 * Skickar mejl med några återförsök (kort backoff) för transaktionella mejl
 * (orderbekräftelse, lösenordsåterställning) som skickas i bakgrunden utan
 * att någon användare väntar interaktivt och kan trycka "försök igen" själv.
 * En tillfällig SMTP-hicka ska inte tyst kosta kunden hela bekräftelsen.
 */
export async function sendMailWithRetry(
  options: Parameters<NonNullable<typeof mailer>["sendMail"]>[0],
  {
    retries = 2,
    logLabel = "mejl",
  }: { retries?: number; logLabel?: string } = {},
) {
  if (!mailer) return false;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      await mailer.sendMail(options);
      return true;
    } catch (error) {
      const isLastAttempt = attempt === retries;
      console.error(
        `Kunde inte skicka ${logLabel} (försök ${attempt + 1}/${retries + 1})${
          isLastAttempt ? ", ger upp" : ""
        }:`,
        error,
      );
      if (isLastAttempt) return false;
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  return false;
}
