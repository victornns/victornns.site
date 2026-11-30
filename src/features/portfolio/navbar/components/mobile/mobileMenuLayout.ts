import { tw } from "@/lib/tailwind";

export const MOBILE_MENU_DRAWER_ID = "mobile-menu-drawer";

/**
 * Where the menu toggle sits. The open drawer puts its own close button on
 * this exact spot, under the toggle: the toggle's animated X stays the visible
 * control, while the close button is the one that keyboard focus and screen
 * readers can reach inside the modal drawer.
 */
export const MENU_TOGGLE_POSITION_CLASSNAME = tw`right-5 top-0 w-8 lg:right-12`;

/** Marker class on that close button, so the toggle drawn over it can mirror its hover. */
export const MOBILE_MENU_CLOSE_MARKER_CLASSNAME = "mobile-menu-close";
