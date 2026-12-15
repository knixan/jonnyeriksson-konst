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

// Målad ikon på en liten benvit pappersfläck, så att de bruna ikonerna syns
// tydligt mot den mörka olivgröna footern.
function PaintedIcon({ src }: { src: string }) {
  return (
    <span
      aria-hidden="true"
      className="paint-blob flex size-10 shrink-0 items-center justify-center bg-background"
    >
      <Image
        src={src}
        alt=""
        width={56}
        height={54}
        className="size-7 object-contain"
      />
    </span>
  );
}

const itemClass =
  "flex min-h-11 items-center gap-3 text-footer-foreground hover:underline hover:decoration-ochre hover:underline-offset-4";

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
  /* Footer i mörk oliv med canvasstruktur och riven överkant som lägger sig
över sektionen ovanför. Logotyp till vänster, kontaktuppgifter och sociala
länkar med de målade ikonerna, copyright under. Uppgifterna kommer från
Sanity, med standardvärden om de saknas. */
  return (
    <footer
      id="kontakt"
      className="canvas torn-top relative z-10 -mt-7 bg-footer text-footer-foreground [--tear:28px]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pt-16 pb-10 sm:px-8 lg:flex-row lg:items-center lg:gap-12 lg:px-12">
        <div className="shrink-0 lg:border-r lg:border-ochre lg:pr-12">
          <Link
            href={`/${lng}`}
            className="flex w-fit flex-col items-start leading-none text-footer-foreground"
          >
            <span className="font-script text-4xl sm:text-5xl">
              Jonny Eriksson
            </span>
            <span className="mt-1 self-center text-[0.7rem] tracking-[0.4em] uppercase">
              Konst
            </span>
          </Link>
          {footerText ? (
            <p className="mt-3 max-w-xs text-sm text-footer-foreground/85">
              {footerText}
            </p>
          ) : null}
        </div>

        <ul className="grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2 lg:flex lg:flex-1 lg:flex-wrap lg:justify-between">
          <li>
            <a href={`mailto:${email}`} className={itemClass}>
              <PaintedIcon src="/icon/icon-email.png" />
              {email}
            </a>
          </li>
          {contact?.phone ? (
            <li>
              <a href={`tel:${contact.phone}`} className={itemClass}>
                <PaintedIcon src="/icon/icon-phone.png" />
                {contact.phone}
              </a>
            </li>
          ) : null}
          <li className="flex min-h-11 items-center gap-3">
            <PaintedIcon src="/icon/icon-map-nail.png" />
            {location}
          </li>
          <li>
            <Link
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <PaintedIcon src="/icon/icon-insta.png" />
              Instagram
            </Link>
          </li>
          {contact?.facebookUrl ? (
            <li>
              <Link
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={itemClass}
              >
                <PaintedIcon src="/icon/icon-facebook.png" />
                Facebook
              </Link>
            </li>
          ) : null}
          {contact?.konstSeUrl ? (
            <li>
              <Link
                href={contact.konstSeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={itemClass}
              >
                <PaintedIcon src="/icon/icon-web.png" />
                konst.se
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
      <div className="border-t border-footer-foreground/15 px-5 py-5 text-center text-xs text-footer-foreground/80">
        © {new Date().getFullYear()} Jonny Eriksson · {t("footer.credit")}
      </div>
    </footer>
  );
}
