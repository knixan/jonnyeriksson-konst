"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/components/cart/cart-context";
import { useTranslation } from "@/i18n/client";
import type { Language } from "@/i18n/settings";

export function CartButton({ lng }: { lng: Language }) {
  const { t } = useTranslation("common");
  const { itemCount } = useCart();
  /* Det här return statement är för att rendera en knapp som användaren kan klicka på för att gå till kundvagnen.
Om det finns artiklar i kundvagnen, visas en röd cirkel med antalet artiklar ovanpå kundvagnsikonen.
När användaren klickar på knappen, navigeras de till sidan /kundvagn. */
  return (
    <Link
      href={`/${lng}/kundvagn`}
      aria-label={t("aria.cart")}
      className="relative text-muted-foreground hover:text-accent"
    >
      <Image
        src="/icon/icon-bag.png"
        alt=""
        width={40}
        height={40}
        unoptimized
        className="size-8"
      />
      {itemCount > 0 ? (
        <span className="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-cta text-[10px] text-cta-foreground">
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}
