import { getContent } from "@/content";
import {
  navbarItemOrder,
  type NavbarItem,
  type NavbarItemId,
  type NavbarItemTarget,
} from "@/features/portfolio/navbar/model";
import type { Locale } from "@/i18n/config";
import { getPagePath } from "@/i18n/routes";
import { getSectionHref } from "@/i18n/sections";

const navbarItemTargets: Record<NavbarItemId, NavbarItemTarget> = {
  about: { level: "primary", pageId: "about" },
  overview: { level: "secondary", sectionId: "about" },
  stack: { level: "secondary", sectionId: "stack" },
  experience: { level: "secondary", sectionId: "experience" },
  education: { level: "secondary", sectionId: "education" },
  projects: { level: "primary", pageId: "projects" },
};

function getTargetHref(locale: Locale, target: NavbarItemTarget): string {
  return target.level === "primary"
    ? getPagePath(locale, target.pageId)
    : getSectionHref(locale, target.sectionId);
}

export function getNavbarItems(locale: Locale): NavbarItem[] {
  const { about, experiences, education, projects, techStack } =
    getContent(locale);

  const labelById: Record<NavbarItemId, string> = {
    about: about.title,
    overview: about.overviewLabel,
    stack: techStack.title,
    experience: experiences.title,
    projects: projects.title,
    education: education.title,
  };

  return navbarItemOrder.map((itemId) => {
    const target = navbarItemTargets[itemId];

    return {
      ...target,
      id: itemId,
      label: labelById[itemId],
      href: getTargetHref(locale, target),
    };
  });
}
