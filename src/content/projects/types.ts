import type { OrganizationId } from "@/content/organizations";
import type {
  ProjectCategory,
  ProjectTag,
} from "@/content/projects/classifications";
import type { Locale } from "@/i18n/config";

export type DesktopDevice = "browser" | "laptop" | "monitor";

export type MockupDevice = "desktop" | "tablet" | "phone";

/**
 * One desktop screenshot, or up to three sharing the same stage as a stack,
 * the first the main, largest one. Several desktops leave out the tablet and the phone.
 */
export type DesktopScreenshots = string | [string, string?, string?];

/** Scrolls a full-page screenshot inside its device: on its own while visible, or while hovered. */
export type ScrollAnimationTrigger = "disabled" | "autoplay" | "hover";

export type ScrollAnimationOptions = {
  trigger: ScrollAnimationTrigger;
  /** Seconds of one pass, pauses and return included; overrides `speed`. */
  duration?: number;
  /** Screen heights scrolled per second while moving. */
  speed?: number;
  /** Passes before stopping; `"infinite"` by default. */
  repeat?: number | "infinite";
  /** After the bottom: `"scroll"` back up (default), `"jump"` to the top, or `"none"` to restart from the top only on the next pass. */
  returnToTop?: "scroll" | "jump" | "none";
};

/** A trigger alone keeps the default timing. */
export type ScrollAnimation = ScrollAnimationTrigger | ScrollAnimationOptions;

/**
 * Paths under `public/`, one folder per project named after its `id`, e.g.
 * `/images/projects/<id>/cover.png` or `/images/projects/<id>/gallery/01.webp`.
 */
export type ProjectImages = {
  /** Shown on its own, without device frames, in cards and highlights. */
  cover?: string;
  desktop?: DesktopScreenshots;
  tablet?: string;
  mobile?: string;
  gallery?: GalleryItem[];
};

/** A gallery entry shown on devices, with the same images and options as the project's own mockup. */
export type GalleryMockup = {
  images: Omit<ProjectImages, "gallery">;
  mockup?: ProjectMockupOptions;
  /** Spans the gallery's full width, for compositions with several devices. */
  wide?: boolean;
};

/** A plain image, or a mockup of the project's screens. */
export type GalleryItem = string | GalleryMockup;

/**
 * How the project is presented in cards and highlights. Every option defaults
 * to whether its image exists, so most projects need none. A device shown
 * without its screenshot displays a placeholder, and the desktop placeholder
 * stands in whenever no other device would be shown.
 */
export type ProjectMockupOptions = {
  /** Shows the cover frameless instead of devices; ignored without a cover image. */
  cover?: boolean;
  /** Frame of the desktop view (a browser window when `true`), shared by every desktop screenshot; `false` leaves it out. */
  desktop?: DesktopDevice | boolean;
  tablet?: boolean;
  phone?: boolean;
  /** Shows the project's address in the devices' browser bars; `true` by default. */
  showAddress?: boolean;
  /**
   * Scroll animation of every device's screenshot, or of each device on its
   * own; disabled by default. Screenshots no taller than their screen stay still.
   */
  scroll?: ScrollAnimation | Partial<Record<MockupDevice, ScrollAnimation>>;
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
