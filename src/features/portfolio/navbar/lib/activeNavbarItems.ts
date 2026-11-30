import type {
  NavbarItem,
  NavbarItemId,
} from "@/features/portfolio/navbar/model";
import type { Locale } from "@/i18n/config";
import { isWithinPage } from "@/i18n/routes";
import type { SectionId } from "@/i18n/sections";

type NavigationState = {
  locale: Locale;
  pathname: string;
  activeSectionId: SectionId | null;
};

/**
 * A page item stays active anywhere within its page, whichever section is in
 * view; a section item only while its section is the one in view. Sections
 * are only considered on the About page, so a value left over from it can't
 * light up a section item for a frame after navigating away.
 */
function isNavbarItemActive(
  item: NavbarItem,
  { locale, pathname, activeSectionId }: NavigationState,
): boolean {
  if (item.level === "primary") {
    return isWithinPage(locale, item.pageId, pathname);
  }

  return (
    isWithinPage(locale, "about", pathname) &&
    item.sectionId === activeSectionId
  );
}

export function getActiveNavbarItemIds(
  items: NavbarItem[],
  state: NavigationState,
): NavbarItemId[] {
  return items
    .filter((item) => isNavbarItemActive(item, state))
    .map((item) => item.id);
}
