import type { OrganizationId } from "@/content/organizations";
import type {
  ProjectCategory,
  ProjectTag,
} from "@/content/projects/classifications";
import type { Locale } from "@/i18n/config";

export type DesktopDevice = "browser" | "laptop" | "monitor";

export type MockupDevice = "desktop" | "tablet" | "phone";

/** A page of a navigation flow: its screenshot, where it's browsed, and where it's clicked. */
export type ScreenPage = {
  src: string;
  /**
   * Recording looped over `src`, its still, instead of browsing the page. Only
   * for a screen with this single page, with an animation set.
   */
  video?: string;
  /**
   * Where to click (or tap) to open the next page, relative to the screenshot:
   * `x` from 0 (left) to 1 (right), `y` from 0 (top) to 1 (bottom). Somewhere
   * in view after a short browse by default; ignored on the last page.
   */
  click?: { x: number; y: number };
  /**
   * Scroll positions to stop at, in order, as shares of how far the page
   * scrolls (0 top, 1 bottom). By default the last page scrolls to its end
   * and the others only as far as their click needs.
   */
  stops?: number[];
};

/** Pages of the same screen, navigated in order, each opened by a click (or tap) on the previous one. */
export type ScreenFlow = {
  pages: [ScreenPage | string, ...(ScreenPage | string)[]];
};

/** One screenshot, or a flow of pages; a flow shows its first page while still. */
export type Screenshot = string | ScreenFlow;

/**
 * One desktop screenshot, or up to three sharing the same stage as a stack,
 * the first the main, largest one. Several desktops leave out the tablet and a single phone.
 */
export type DesktopScreenshots =
  Screenshot | [Screenshot, Screenshot?, Screenshot?];

/**
 * One phone screenshot, or two. A pair also joins several desktops, which
 * otherwise leave the phone out.
 */
export type PhoneScreenshots = Screenshot | [Screenshot, Screenshot];

/** Plays a screen's browsing (scrolling, pointer and page changes): on its own while visible, or while hovered. */
export type ScreenAnimationTrigger = "disabled" | "autoplay" | "hover";

export type PageTransition = "fade" | "slide" | "none";

export type ScreenAnimationOptions = {
  trigger: ScreenAnimationTrigger;
  /** Seconds of one pass, pauses and return included; overrides `speed` and `pause`. */
  duration?: number;
  /** Screen heights scrolled per second while moving. */
  speed?: number;
  /** Seconds of the reading pauses between scroll moves, varied around this value. */
  pause?: number;
  /** Shows a cursor on desktops and touch indicators on tablets and phones; `true` by default. */
  pointer?: boolean;
  /** Page change of a flow; `"fade"` on desktops and `"slide"` on tablets and phones by default. */
  transition?: PageTransition;
  /** Passes before stopping; `"infinite"` by default. */
  repeat?: number | "infinite";
  /**
   * At the end of a pass: back to the top of the first page smoothly
   * (`"scroll"`, default) or at once (`"jump"`), or `"none"` to restart only
   * on the next pass.
   */
  returnToTop?: "scroll" | "jump" | "none";
  /** When a hover trigger's hover ends: back to the start (`"reset"`, default), or `"pause"` to resume there on the next hover. */
  onLeave?: "reset" | "pause";
};

export type MailMessage = {
  sender: string;
  subject: string;
  /** Snippet shown under the subject in the inbox list. */
  preview: string;
};

export type MailClientOptions = {
  inbox: MailMessage[];
  /** Index in `inbox` of the message the screenshots show. */
  open: number;
};

/** A trigger alone keeps the default timing. */
export type ScreenAnimation = ScreenAnimationTrigger | ScreenAnimationOptions;

/**
 * Paths under `public/`, one folder per site named after its domain, with one
 * per page, e.g. `/images/projects/<domain>/<page>/<viewport>.avif`.
 */
export type ProjectImages = {
  /** Shown on its own, without device frames, in cards and highlights. */
  cover?: string;
  desktop?: DesktopScreenshots;
  tablet?: Screenshot;
  mobile?: PhoneScreenshots;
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
   * Shows the desktop and phone screenshots as a message open in a mail
   * client, for email projects.
   */
  mail?: MailClientOptions;
  /**
   * Browsing animation of every device's screen, or of each device on its
   * own; disabled by default. A single screenshot no taller than its screen
   * stays still.
   */
  animation?: ScreenAnimation | Partial<Record<MockupDevice, ScreenAnimation>>;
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
    repository?: {
      url: string;
    };
  };
  summary: string[];
  technologies?: string[];
  images?: ProjectImages;
  mockup?: ProjectMockupOptions;
  category: ProjectCategory;
  tags: ProjectTag[];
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
  repository: string;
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
  /** The `items` shown in the featured carousel, in its order. */
  featuredItems: Project[];
};
