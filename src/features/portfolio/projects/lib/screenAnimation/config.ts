import type {
  MockupDevice,
  PageTransition,
  ProjectMockupOptions,
  ScreenPage,
  Screenshot,
  ScrollAnimation,
  ScrollAnimationOptions,
} from "@/content/projects";

export type PointerKind = "cursor" | "touch" | "none";

/** A screen's animation with every default applied; only enabled ones exist. */
export type ScreenAnimationConfig = {
  trigger: "autoplay" | "hover";
  duration?: number;
  speed: number;
  pause: number;
  pointer: PointerKind;
  transition: PageTransition;
  repeat: number | "infinite";
  returnToTop: NonNullable<ScrollAnimationOptions["returnToTop"]>;
  onLeave: NonNullable<ScrollAnimationOptions["onLeave"]>;
};

const DEFAULT_SPEED = 0.6;
const DEFAULT_PAUSE = 0.9;

function isDeviceMap(
  scroll: NonNullable<ProjectMockupOptions["scroll"]>,
): scroll is Partial<Record<MockupDevice, ScrollAnimation>> {
  return typeof scroll === "object" && !("trigger" in scroll);
}

/** The screen's pages, at least one, in navigation order. */
export function getScreenPages(screenshot: Screenshot): ScreenPage[] {
  const pages =
    typeof screenshot === "string" ? [screenshot] : screenshot.pages;
  return pages.map((page) => (typeof page === "string" ? { src: page } : page));
}

/** The device's screen animation, or `undefined` when it's disabled. */
export function resolveScreenAnimation(
  scroll: ProjectMockupOptions["scroll"],
  device: MockupDevice,
): ScreenAnimationConfig | undefined {
  if (!scroll) return undefined;

  const animation = isDeviceMap(scroll) ? scroll[device] : scroll;
  const options =
    typeof animation === "string" ? { trigger: animation } : animation;

  if (!options || options.trigger === "disabled") return undefined;

  const isDesktop = device === "desktop";
  const pointerKind = isDesktop ? "cursor" : "touch";

  return {
    trigger: options.trigger,
    duration: options.duration,
    speed: options.speed ?? DEFAULT_SPEED,
    pause: options.pause ?? DEFAULT_PAUSE,
    pointer: options.pointer === false ? "none" : pointerKind,
    transition: options.transition ?? (isDesktop ? "fade" : "slide"),
    repeat: options.repeat ?? "infinite",
    returnToTop: options.returnToTop ?? "scroll",
    onLeave: options.onLeave ?? "reset",
  };
}
