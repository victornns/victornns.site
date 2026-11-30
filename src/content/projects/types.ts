import type { OrganizationId } from "@/content/organizations";
import type {
  ProjectCategory,
  ProjectTag,
} from "@/content/projects/classifications";
import type { Locale } from "@/i18n/config";

export type DesktopDevice = "browser" | "laptop" | "monitor";

/**
 * Paths under `public/`, one folder per project named after its `id`, e.g.
 * `/images/projects/<id>/cover.png` or `/images/projects/<id>/gallery/01.webp`.
 */
export type ProjectImages = {
  /** Shown on its own, without device frames, in cards and highlights. */
  cover?: string;
  desktop?: string;
  tablet?: string;
  mobile?: string;
  gallery?: string[];
};

/**
 * How the project is presented in cards and highlights. Every option defaults
 * to whether its image exists, so most projects need none. A device shown
 * without its screenshot displays a placeholder, and the desktop placeholder
 * stands in whenever no other device would be shown.
 */
export type ProjectMockupOptions = {
  /** Shows the cover frameless instead of devices; ignored without a cover image. */
  cover?: boolean;
  /** Frame of the desktop view (a browser window when `true`), or `false` to leave it out. */
  desktop?: DesktopDevice | boolean;
  tablet?: boolean;
  phone?: boolean;
  /** Shows the project's address in the devices' browser bars; `true` by default. */
  showAddress?: boolean;
};

export type Project = {
  id: string;
  /** Public slug in this locale. */
  slug: string;
  /** Public slug in every locale, matched by the stable `id`. */
  slugs: Record<Locale, string>;
  title: string;
  organizationId?: OrganizationId;
  date: string;
  links?: {
    official?: {
      url: string;
      expired?: boolean;
    };
    preview?: {
      url: string;
    };
  };
  summary: string[];
  technologies?: string[];
  images?: ProjectImages;
  mockup?: ProjectMockupOptions;
  category: ProjectCategory;
  tags: ProjectTag[];
  featured?: boolean;
  highlight?: boolean;
};

/** Raw project entry: slugs are resolved (with dedupe) from the localized title unless set manually. */
export type ProjectInput = Omit<Project, "slug" | "slugs"> & { slug?: string };

export type ProjectsLabels = {
  viewProject: string;
  aboutProject: string;
  nextProject: string;
  previousProject: string;
  preview: string;
  projectDetails: string;
  stack: string;
  design: string;
  gallery: string;
};

export type ProjectsListingLabels = {
  /** Visually hidden heading of the listing section. */
  title: string;
  /** Accessible name of the category tabs. */
  categories: string;
  allCategories: string;
  tags: string;
  /** Precedes the "visible / total" project count, e.g. "Exibindo 06 / 18". */
  showing: string;
  clearFilters: string;
  noResults: string;
  /** Reveals the projects beyond the initial page of the listing. */
  showAll: string;
  /** Invites scrolling from the featured carousel down to the full listing. */
  scrollCue: string;
};

export type ProjectsFeaturedLabels = {
  title: string;
  /** Spoken roles (`aria-roledescription`) of the carousel and its slides. */
  carousel: string;
  slide: string;
  previous: string;
  next: string;
};

export type ProjectsContent = {
  title: string;
  description: string;
  hero: {
    /** Short intro shown beside the page title. */
    description: string;
  };
  labels: ProjectsLabels;
  listing: ProjectsListingLabels;
  featured: ProjectsFeaturedLabels;
  categoryLabels: Record<ProjectCategory, string>;
  tagLabels: Record<ProjectTag, string>;
  items: Project[];
};
