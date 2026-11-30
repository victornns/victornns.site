import type { MouseEvent } from "react";

/** A link to the current page without a `#fragment`: Next.js would jump to the top instantly instead of scrolling there like the fragment links do. */
function isSamePageTopLink(href: string): boolean {
  const { pathname, hash } = new URL(href, window.location.href);
  return pathname === window.location.pathname && hash === "";
}

function scrollToTopOfPage(href: string) {
  if (window.location.hash) {
    window.history.pushState(null, "", href);
  }
  window.scrollTo({ top: 0 });
}

/** Takes over a plain click on a same-page top link so it scrolls like the fragment links (following the global `scroll-behavior`); any other link is left to Next.js. */
export function scrollToTopIfSamePage(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
) {
  if (!isSamePageTopLink(href)) {
    return;
  }

  event.preventDefault();
  scrollToTopOfPage(href);
}
