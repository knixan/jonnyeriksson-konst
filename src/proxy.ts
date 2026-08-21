import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import {
  cookieName,
  fallbackLng,
  isLanguage,
  languages,
} from "@/i18n/settings";

function detectLocale(request: NextRequest): string {
  const cookieLocale = request.cookies.get(cookieName)?.value;
  if (cookieLocale && isLanguage(cookieLocale)) return cookieLocale;

  const acceptLanguage = request.headers.get("accept-language");
  const preferred = acceptLanguage?.split(",")[0]?.split("-")[0];
  if (preferred && isLanguage(preferred)) return preferred;

  return fallbackLng;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isPublicAdminPath =
      pathname === "/admin/login" ||
      pathname.startsWith("/admin/glomt-losenord") ||
      pathname.startsWith("/admin/aterstall-losenord");
    if (!isPublicAdminPath) {
      const sessionCookie = getSessionCookie(request);
      if (!sessionCookie) {
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }
    }
    return NextResponse.next();
  }

  // Storefront-sidor ligger under /{lng}/... — omdirigera obestämda sökvägar
  // (t.ex. "/" eller "/produkter") till rätt språk baserat på cookie eller
  // Accept-Language, annars svenska som standard.
  const hasLocale = languages.some(
    (lng) => pathname === `/${lng}` || pathname.startsWith(`/${lng}/`),
  );
  if (!hasLocale) {
    const locale = detectLocale(request);
    const url = new URL(
      `/${locale}${pathname}${request.nextUrl.search}`,
      request.url,
    );
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|studio|.*\\..*).*)"],
};
