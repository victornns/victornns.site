"use client";

import type { NavbarLabels } from "@/content/navbar";
import {
  MENU_TOGGLE_POSITION_CLASSNAME,
  MOBILE_MENU_CLOSE_MARKER_CLASSNAME,
  MOBILE_MENU_DRAWER_ID,
} from "@/features/portfolio/navbar/components/mobile/mobileMenuLayout";
import { NavbarLink } from "@/features/portfolio/navbar/components/NavbarLink";
import { ResumeButton } from "@/features/portfolio/navbar/components/ResumeButton";
import type {
  NavbarItem,
  NavbarItemId,
} from "@/features/portfolio/navbar/model";
import { Drawer } from "@/features/portfolio/ui/drawer/Drawer";
import { LocaleSwitchLinks } from "@/features/portfolio/ui/LocaleSwitchLinks";
import type { Locale } from "@/i18n/config";
import { joinClassNames, tw } from "@/lib/tailwind";

// Its icon is hidden: the menu toggle's X is drawn right over it.
const CLOSE_BUTTON_CLASSNAME = tw`[&>span]:invisible`;

const MOBILE_LINK_CLASSNAME = tw`flex items-center justify-between border-b py-4 leading-none transition hover:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black`;

const MOBILE_SECONDARY_LINK_CLASSNAME = tw`flex items-center justify-between border-b py-3.5 pl-4 text-sm leading-none text-muted transition hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black`;

const MOBILE_LINK_ACTIVE_CLASSNAME = tw`font-semibold text-black`;

type MobileMenuDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: NavbarItem[];
  activeItemIds: NavbarItemId[];
  onNavigate: (item: NavbarItem) => void;
  labels: NavbarLabels;
  locale: Locale;
  localeHref: Record<Locale, string>;
  skipEnterAnimation?: boolean;
  /** The navbar row height, shared with the menu toggle so the close button covers it exactly. */
  closeButtonClassName: string;
};

export function MobileMenuDrawer({
  open,
  onOpenChange,
  items,
  activeItemIds,
  onNavigate,
  labels,
  locale,
  localeHref,
  skipEnterAnimation,
  closeButtonClassName,
}: MobileMenuDrawerProps) {
  function closeDrawer() {
    onOpenChange(false);
  }

  return (
    <Drawer
      id={MOBILE_MENU_DRAWER_ID}
      open={open}
      onOpenChange={onOpenChange}
      title={labels.menu}
      closeLabel={labels.closeMenu}
      contentClassName={tw`max-w-sm pt-20 [--drawer-panel-width:82vw]`}
      closeButtonClassName={joinClassNames(
        MENU_TOGGLE_POSITION_CLASSNAME,
        closeButtonClassName,
        CLOSE_BUTTON_CLASSNAME,
        MOBILE_MENU_CLOSE_MARKER_CLASSNAME,
      )}
      skipEnterAnimation={skipEnterAnimation}
    >
      <div className="flex min-h-full flex-col gap-10">
        <header className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <p className="text-wide-tracking text-xs text-muted">
              {labels.navigation}
            </p>

            <LocaleSwitchLinks
              locale={locale}
              localeHref={localeHref}
              reopenMobileMenu
            />
          </div>
          <h2 className="text-2xl font-semibold leading-none">{labels.menu}</h2>
        </header>

        <nav aria-label={labels.menu}>
          <ul className="flex flex-col border-t">
            {items.map((item) => (
              <li key={item.id}>
                <NavbarLink
                  item={item}
                  className={
                    item.level === "primary"
                      ? MOBILE_LINK_CLASSNAME
                      : MOBILE_SECONDARY_LINK_CLASSNAME
                  }
                  activeClassName={MOBILE_LINK_ACTIVE_CLASSNAME}
                  isActive={activeItemIds.includes(item.id)}
                  onNavigate={() => {
                    closeDrawer();
                    onNavigate(item);
                  }}
                />
              </li>
            ))}
          </ul>
        </nav>

        <ResumeButton locale={locale} onClick={closeDrawer} />
      </div>
    </Drawer>
  );
}
