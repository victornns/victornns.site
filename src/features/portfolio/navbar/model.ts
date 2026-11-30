import type { PageId } from "@/i18n/routes";
import type { SectionId } from "@/i18n/sections";

/** The About page sections plus the standalone projects page; "overview" anchors the About page's first section. */
export type NavbarItemId = SectionId | "overview" | "projects";

export const navbarItemOrder: NavbarItemId[] = [
  "about",
  "overview",
  "stack",
  "experience",
  "education",
  "projects",
];

/** Primary items are pages; secondary ones are anchors within the About page. */
export type NavbarItemTarget =
  | { level: "primary"; pageId: PageId }
  | { level: "secondary"; sectionId: SectionId };

export type NavbarItem = NavbarItemTarget & {
  id: NavbarItemId;
  label: string;
  href: string;
};
