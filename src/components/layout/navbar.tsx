"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { CartButton } from "@/components/cart/cart-button";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { SearchForm } from "@/components/shop/search-form";
import { useTranslation } from "@/i18n/client";
import type { Language } from "@/i18n/settings";
import { cn } from "@/lib/utils";

export function Navbar({ lng }: { lng: Language }) {
  const { t } = useTranslation("common");
  const pathname = usePathname();
  const isHome = pathname === `/${lng}`;
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const searchRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { href: `/${lng}/produkter?typ=ORIGINAL`, label: t("nav.originals") },
    { href: `/${lng}/produkter?typ=PRINT`, label: t("nav.prints") },
    { href: `/${lng}#om-konstnaren`, label: t("nav.about") },
    { href: `/${lng}/kontakt`, label: t("nav.contact") },
  ];

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!searchOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSearchOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen]);
  /* Navigeringen ligger alltid på papper (benvit bakgrund), så länkar, sök,
språkval och kundvagn aldrig hamnar ovanpå en målning. På startsidan smälter
den ihop med hero-sektionen under (ingen kantlinje); på övriga sidor är den
klistrad överst med en tunn kant. Språkväljaren syns i toppraden från
surfplattebredd och överst i mobilmenyn. Ikonerna är de målade ikonerna i
public/icon/. */
  return (
    <header
      className={cn(
        "z-40 bg-background",
        isHome
          ? "relative"
          : "sticky top-0 border-b border-border bg-background/95 backdrop-blur",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-12 lg:py-4">
        <Link
          href={`/${lng}`}
          className="flex shrink-0 flex-col items-start leading-none text-foreground lg:border-r lg:border-ochre lg:pr-7"
        >
          <span className="font-script text-[1.55rem] min-[380px]:text-[2.1rem] sm:text-4xl xl:text-[2.6rem]">
            Jonny Eriksson
          </span>
          <span className="mt-1 self-center text-[0.7rem] tracking-[0.4em] text-foreground uppercase">
            Konst
          </span>
        </Link>

        <nav className="hidden flex-1 items-center gap-5 pl-8 font-heading text-lg whitespace-nowrap text-foreground lg:flex xl:gap-8">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="ink-link py-1">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <div ref={searchRef} className="relative hidden lg:block">
            <button
              type="button"
              aria-label={searchOpen ? t("aria.closeSearch") : t("aria.search")}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((value) => !value)}
              className="group flex size-11 items-center justify-center"
            >
              <Image
                src="/icon/icon-search.png"
                alt=""
                width={72}
                height={69}
                className="size-9 object-contain transition-transform duration-300 group-hover:-rotate-12"
              />
            </button>
            {searchOpen ? (
              <SearchForm
                lng={lng}
                autoFocus
                onSubmit={() => setSearchOpen(false)}
                className="absolute top-full right-0 mt-3 w-64"
              />
            ) : null}
          </div>
          <LanguageSwitcher
            lng={lng}
            className="hidden border-ochre sm:flex lg:border-x lg:px-2"
          />
          <CartButton lng={lng} />
          <button
            type="button"
            aria-label={open ? t("aria.closeMenu") : t("aria.menu")}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="flex size-11 flex-col items-center justify-center gap-1.5 text-foreground lg:hidden"
          >
            <span
              className={`h-px w-6 bg-current transition-transform ${
                open ? "translate-y-1.75 rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-6 bg-current transition-opacity ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-px w-6 bg-current transition-transform ${
                open ? "-translate-y-1.75 -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {open ? (
        <nav className="flex flex-col gap-4 border-t border-border bg-background px-4 py-4 text-foreground sm:px-6 lg:hidden">
          <LanguageSwitcher lng={lng} className="-ml-2 sm:hidden" />
          <SearchForm lng={lng} />
          <div className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex min-h-11 items-center font-heading text-xl hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
