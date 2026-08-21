"use client";

import { usePathname, useRouter } from "next/navigation";

import { cookieName, languages, type Language } from "@/i18n/settings";
import { cn } from "@/lib/utils";

function setLocaleCookie(target: Language) {
  document.cookie = `${cookieName}=${target}; path=/; max-age=31536000`;
}

export function LanguageSwitcher({
  lng,
  className,
}: {
  lng: Language;
  className?: string;
}) {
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
      className={cn(
        "flex items-center gap-1.5 text-xs tracking-wide uppercase",
        className,
      )}
    >
      {languages.map((code, index) => (
        <span key={code} className="flex items-center gap-1.5">
          {index > 0 ? (
            <span className="text-muted-foreground" aria-hidden>
              /
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => switchTo(code)}
            aria-current={code === lng ? "true" : undefined}
            className={
              code === lng
                ? "text-accent"
                : "text-muted-foreground hover:text-accent"
            }
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  );
}
