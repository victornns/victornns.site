import { NextResponse } from "next/server";

import { defaultLocale, isValidLocale } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import { resolveRoute } from "@/i18n/routes";

import type { NextRequest } from "next/server";

/** Forwards the request, tagging it with the resolved locale so pages (notably `not-found`) can read it. */
function forward(request: NextRequest, locale: Locale, rewriteTo?: URL) {
  const headers = new Headers(request.headers);
  headers.set("x-locale", locale);

  return rewriteTo
    ? NextResponse.rewrite(rewriteTo, { request: { headers } })
    : NextResponse.next({ request: { headers } });
}

export function middleware(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const [firstSegment] = segments;
  const hasLocalePrefix = isValidLocale(firstSegment);
  const locale: Locale = hasLocalePrefix ? firstSegment : defaultLocale;
  const route = hasLocalePrefix ? segments.slice(1) : segments;
  const { publicSegments, internalSegments } = resolveRoute(locale, route);

  // The canonical path has the page's current public URL and no prefix for the
  // default locale (/pt/x -> /x). Computing it whole keeps every URL to a
  // single redirect instead of one hop per rule.
  const canonicalSegments = [
    ...(locale === defaultLocale ? [] : [locale]),
    ...publicSegments,
  ];

  if (canonicalSegments.join("/") !== segments.join("/")) {
    const url = request.nextUrl.clone();
    url.pathname = `/${canonicalSegments.join("/")}`;
    return NextResponse.redirect(url, 308);
  }

  // Public slugs are translated back to the folder names under
  // `src/app/[locale]/`; the default locale also gets its internal prefix.
  if (hasLocalePrefix && internalSegments.join("/") === route.join("/")) {
    return forward(request, locale);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${[locale, ...internalSegments].join("/")}`;

  return forward(request, locale, url);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
