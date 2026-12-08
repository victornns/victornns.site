import { getContent } from "@/content";
import { getProjectLocaleLinks } from "@/features/portfolio/projects/lib/projectPaths";
import { defaultLocale, locales, SITE_URL, type Locale } from "@/i18n/config";
import { getAlternates, getPagePath, type PageId } from "@/i18n/routes";

import type { MetadataRoute } from "next";

const PAGE_IDS: PageId[] = ["about", "projects", "resume"];

function getPageLocaleLinks(pageId: PageId): Record<Locale, string> {
  return Object.fromEntries(
    locales.map((locale) => [locale, getPagePath(locale, pageId)]),
  ) as Record<Locale, string>;
}

function toAbsoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** One entry per locale of a page, each listing all of its translations, matching the page's hreflang. */
function getEntries(
  pathByLocale: Record<Locale, string>,
): MetadataRoute.Sitemap {
  const { languages } = getAlternates(defaultLocale, pathByLocale);
  const absoluteLanguages = Object.fromEntries(
    Object.entries(languages ?? {}).map(([language, path]) => [
      language,
      toAbsoluteUrl(String(path)),
    ]),
  );

  return locales.map((locale) => ({
    url: toAbsoluteUrl(pathByLocale[locale]),
    alternates: { languages: absoluteLanguages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getContent(defaultLocale).projects.items;

  return [
    ...PAGE_IDS.map(getPageLocaleLinks),
    ...projects.map(getProjectLocaleLinks),
  ].flatMap(getEntries);
}
