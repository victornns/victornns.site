import {
  defaultLocale,
  getLocalizedPath,
  getLocalizedUrl,
  localeToHtmlLang,
  locales,
  type Locale,
} from "@/i18n/config";

import type { Metadata } from "next";

export type PageId = "about" | "projects" | "resume";

/**
 * Groups the portfolio's pages in their URLs, public and internal alike. It
 * has no page of its own.
 */
const PORTFOLIO_SEGMENT = "portfolio";

const portfolioPageIds: ReadonlySet<PageId> = new Set(["about", "projects"]);

/** The portfolio's landing page, also served from the site's and the section's roots. */
const HOME_PAGE_ID: PageId = "about";

/** Internal folder name of each page, under `src/app/[locale]/` or its `portfolio/`. */
const pageRouteSegments: Record<PageId, string> = {
  about: "sobre",
  projects: "projetos",
  resume: "curriculo",
};

/** Public URL slug of each page in each locale. */
const pageSlugs: Record<Locale, Record<PageId, string>> = {
  pt: {
    about: "sobre",
    projects: "projetos",
    resume: "curriculo",
  },
  en: {
    about: "about",
    projects: "projects",
    resume: "resume",
  },
};

const pageIds = Object.keys(pageRouteSegments) as PageId[];

function getPageSegments(pageId: PageId, slug: string): string[] {
  return portfolioPageIds.has(pageId) ? [PORTFOLIO_SEGMENT, slug] : [slug];
}

function getPageSlugPath(locale: Locale, pageId: PageId): string {
  return getPageSegments(pageId, pageSlugs[locale][pageId]).join("/");
}

/** Separates the portfolio segment from the page's slug and what follows it. */
function splitRoute(segments: string[]) {
  const isInPortfolio = segments[0] === PORTFOLIO_SEGMENT;
  const [slug, ...rest] = isInPortfolio ? segments.slice(1) : segments;

  return { isInPortfolio, slug, rest };
}

/**
 * Resolves a path, without its locale prefix, to the URL it should be at and
 * the route that serves it. A page's URL from before the portfolio segment, or
 * with its folder name instead of its slug, resolves to its current URL; paths
 * of no known page are left as they are.
 */
export function resolveRoute(locale: Locale, segments: string[]) {
  const { isInPortfolio, slug, rest } = splitRoute(segments);
  const pageId = slug
    ? pageIds.find(
        (id) =>
          pageSlugs[locale][id] === slug || pageRouteSegments[id] === slug,
      )
    : HOME_PAGE_ID;

  if (!pageId || (isInPortfolio && !portfolioPageIds.has(pageId))) {
    return { publicSegments: segments, internalSegments: segments };
  }

  return {
    publicSegments: [
      ...getPageSegments(pageId, pageSlugs[locale][pageId]),
      ...rest,
    ],
    internalSegments: [
      ...getPageSegments(pageId, pageRouteSegments[pageId]),
      ...rest,
    ],
  };
}

export function getPagePath(locale: Locale, pageId: PageId): string {
  return getLocalizedPath(locale, getPageSlugPath(locale, pageId));
}

/** Whether `pathname` is the page itself or one of its subpaths (e.g. a project under the projects page). */
export function isWithinPage(
  locale: Locale,
  pageId: PageId,
  pathname: string,
): boolean {
  const pagePath = getPagePath(locale, pageId);
  return pathname === pagePath || pathname.startsWith(`${pagePath}/`);
}

/** The portfolio's short address, which leads to its landing page. */
export function getPortfolioUrl(locale: Locale): string {
  return getLocalizedUrl(locale, PORTFOLIO_SEGMENT);
}

export function getPageUrl(locale: Locale, pageId: PageId): string {
  return getLocalizedUrl(locale, getPageSlugPath(locale, pageId));
}

/**
 * Resolves the page of a path, without its locale prefix, from its public slug
 * in any locale; the site's and the portfolio's roots are the home page.
 */
export function getPageIdFromSegments(segments: string[]): PageId | undefined {
  const { slug } = splitRoute(segments);
  if (!slug) return HOME_PAGE_ID;

  return pageIds.find((pageId) =>
    locales.some((locale) => pageSlugs[locale][pageId] === slug),
  );
}

/** Canonical and hreflang alternates for a page available at `pathByLocale`. */
export function getAlternates(
  locale: Locale,
  pathByLocale: Record<Locale, string>,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: pathByLocale[locale],
    languages: {
      ...Object.fromEntries(
        locales.map((target) => [
          localeToHtmlLang[target],
          pathByLocale[target],
        ]),
      ),
      "x-default": pathByLocale[defaultLocale],
    },
  };
}

export function getPageAlternates(
  locale: Locale,
  pageId: PageId,
): NonNullable<Metadata["alternates"]> {
  return getAlternates(
    locale,
    Object.fromEntries(
      locales.map((target) => [target, getPagePath(target, pageId)]),
    ) as Record<Locale, string>,
  );
}
