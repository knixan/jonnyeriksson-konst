"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/components/cart/cart-context";
import { useTranslation } from "@/i18n/client";
import type { Language } from "@/i18n/settings";

export function CartButton({ lng }: { lng: Language }) {
  const { t } = useTranslation("common");
  const { itemCount } = useCart();
  /* Knapp till kundvagnen med den målade väskikonen. Finns det varor visas
antalet i en liten oliv bricka i ikonens hörn, utan att täcka själva ikonen.
Tryckytan är minst 44×44 px. */
  return (
    <Link
      href={`/${lng}/kundvagn`}
      aria-label={t("aria.cart")}
      className="group relative flex size-11 items-center justify-center"
    >
      <Image
        src="/icon/icon-bag.png"
        alt=""
        width={72}
        height={69}
        className="size-9 object-contain transition-transform duration-300 group-hover:-rotate-6"
      />
      {itemCount > 0 ? (
        <span className="absolute top-0 -right-1 flex min-w-5 items-center justify-center rounded-full bg-cta px-1 text-[11px] leading-5 font-semibold text-cta-foreground ring-2 ring-background">
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}
