"use client";

import { Fragment } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useTranslation } from "@/i18n/client";
import { cookieName, languages, type Language } from "@/i18n/settings";
import { cn } from "@/lib/utils";

function setLocaleCookie(target: Language) {
  document.cookie = `${cookieName}=${target}; path=/; max-age=31536000`;
}

/* Språkväljare sv / en. Tydlig nog att hittas direkt: kolbrun text på papper,
aktivt språk i fetstil med ett målat ockradrag under. Varje knapp har en
tryckyta på minst 44×44 px och läses upp som språkets namn. */
export function LanguageSwitcher({
  lng,
  className,
}: {
  lng: Language;
  className?: string;
}) {
  const { t } = useTranslation("common");
  const pathname = usePathname();
  const router = useRouter();

  const switchTo = (target: Language) => {
    if (target === lng) return;
    setLocaleCookie(target);
    const rest = pathname.split("/").slice(2).join("/");
    router.push(`/${target}${rest ? `/${rest}` : ""}`);
    router.refresh();
  };

  return (
    <div
      role="group"
      aria-label={t("aria.language")}
      className={cn("flex items-center", className)}
    >
      {languages.map((code, index) => {
        const active = code === lng;
        return (
          <Fragment key={code}>
            {index > 0 ? (
              <span aria-hidden="true" className="h-5 w-px bg-foreground/30" />
            ) : null}
            <button
              type="button"
              lang={code}
              onClick={() => switchTo(code)}
              aria-label={t(`language.${code}`)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "relative flex min-h-11 min-w-11 items-center justify-center px-2 font-heading text-lg tracking-[0.14em] uppercase transition-colors",
                active
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {code}
              {active ? (
                <span
                  aria-hidden="true"
                  className="brush-line absolute bottom-1.5 left-1/2 h-1.5 w-8 -translate-x-1/2"
                />
              ) : null}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
