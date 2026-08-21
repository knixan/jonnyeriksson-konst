import Image from "next/image";
import Link from "next/link";

import { getT } from "@/i18n/server";
import type { Language } from "@/i18n/settings";
import { localizedField } from "@/lib/localized";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";
import { sanityFetch } from "@/sanity/lib/live";

const fallbackContact = {
  email: "jonnyeriksson@hotmail.com",
  location: "Hallsberg, Sverige",
  instagramUrl: "https://www.instagram.com/jonnyeriksson.art/",
};

export async function Footer({ lng }: { lng: Language }) {
  const [{ data }, t] = await Promise.all([
    sanityFetch({ query: SITE_SETTINGS_QUERY }),
    getT(lng, "common"),
  ]);
  const settings = data as SiteSettings | null;
  const contact = settings?.contact;
  const footerText = localizedField(lng, settings?.footer?.text);

  const email = contact?.email || fallbackContact.email;
  const location = contact?.location || fallbackContact.location;
  const instagramUrl = contact?.instagramUrl || fallbackContact.instagramUrl;
  /* Det här return statement är för att rendera en footer-sektion på hemsidan som innehåller kontaktinformation och länkar till sociala medier.
Sektionen innehåller en logotyp, en beskrivning, telefonnummer, e-postadress, plats och länkar till Instagram, Facebook och konst.se. 
Om det inte finns någon kontaktinformation i inställningarna, används standardvärden. 
Footer-sektionen är responsiv och anpassar sig efter skärmstorleken. */
  return (
    <footer id="kontakt" className="bg-footer text-footer-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href={`/${lng}`}
            className="flex flex-col items-start leading-none text-primary-foreground"
          >
            <span className="font-script text-xl sm:text-5xl">
              Jonny Eriksson
            </span>
            <span className="mt-1 self-center text-xs tracking-[0.35em] text-primary-foreground uppercase">
              Konst
            </span>
          </Link>
          {footerText ? (
            <p className="mt-2 max-w-sm text-sm text-footer-foreground/70">
              {footerText}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 text-sm text-footer-foreground/80">
          {contact?.phone ? (
            <a
              href={`tel:${contact.phone}`}
              className="flex items-center gap-2 hover:text-accent"
            >
              <Image
                src="/icon/icon-phone.png"
                alt=""
                width={16}
                height={16}
                unoptimized
                className="size-4"
              />
              {contact.phone}
            </a>
          ) : null}
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-2 hover:text-accent"
          >
            <Image
              src="/icon/icon-email.png"
              alt=""
              width={16}
              height={16}
              unoptimized
              className="size-8"
            />
            {email}
          </a>
          <span className="flex items-center gap-2">
            <Image
              src="/icon/icon-map-nail.png"
              alt=""
              width={16}
              height={16}
              unoptimized
              className="size-8"
            />
            {location}
          </span>
          <Link
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-accent"
          >
            <Image
              src="/icon/icon-insta.png"
              alt=""
              width={16}
              height={16}
              unoptimized
              className="size-8"
            />
            Instagram
          </Link>
          {contact?.facebookUrl ? (
            <Link
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-accent"
            >
              <Image
                src="/icon/icon-facebook.png"
                alt=""
                width={16}
                height={16}
                unoptimized
                className="size-8"
              />
              Facebook
            </Link>
          ) : null}
          {contact?.konstSeUrl ? (
            <Link
              href={contact.konstSeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent"
            >
              konst.se
            </Link>
          ) : null}
        </div>
      </div>
      <div className="border-t border-footer-foreground/10 px-6 py-4 text-center text-xs text-footer-foreground/50">
        © {new Date().getFullYear()} Jonny Eriksson - {t("footer.credit")}
      </div>
    </footer>
  );
}
