import type { SanityImageSource } from "@sanity/image-url";
import { defineQuery } from "next-sanity";
import type { PortableTextBlock } from "@portabletext/types";

export const SITE_SETTINGS_QUERY = defineQuery(
  `*[_id == "siteSettings"][0]{ hero, about, contact, footer, announcement }`,
);

type Locale<T> = { sv?: T; en?: T };

export type SiteSettings = {
  hero?: {
    eyebrow?: Locale<string>;
    heading?: Locale<string>;
    subheading?: Locale<string>;
    image?: SanityImageSource;
  };
  about?: {
    heading?: Locale<string>;
    body?: Locale<PortableTextBlock[]>;
    image?: SanityImageSource;
  };
  contact?: {
    phone?: string;
    email?: string;
    facebookUrl?: string;
    instagramUrl?: string;
    konstSeUrl?: string;
    location?: string;
  };
  footer?: {
    text?: Locale<string>;
  };
  announcement?: {
    enabled?: boolean;
    text?: Locale<string>;
  };
};
