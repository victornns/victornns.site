import type {
  MockupDevice,
  PageTransition,
  ProjectMockupOptions,
  ScreenAnimation,
  ScreenAnimationOptions,
  ScreenPage,
  Screenshot,
} from "@/content/projects";

export type PointerKind = "cursor" | "touch" | "none";

/** A screen's animation with every default applied and every value usable; only enabled ones exist. */
export type ScreenAnimationConfig = {
  trigger: "autoplay" | "hover";
  duration?: number;
  speed: number;
  pause: number;
  pointer: PointerKind;
  transition: PageTransition;
  repeat: number | "infinite";
  returnToTop: NonNullable<ScreenAnimationOptions["returnToTop"]>;
  onLeave: NonNullable<ScreenAnimationOptions["onLeave"]>;
};

const DEFAULT_SPEED = 0.6;
const DEFAULT_PAUSE = 0.9;

function isDeviceMap(
  animation: NonNullable<ProjectMockupOptions["animation"]>,
): animation is Partial<Record<MockupDevice, ScreenAnimation>> {
  return typeof animation === "object" && !("trigger" in animation);
}

function isPositive(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0;
}

function clampShare(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

/** Keeps click positions and scroll stops within the screenshot, whatever the data says. */
function sanitizePage({ src, video, click, stops }: ScreenPage): ScreenPage {
  return {
    src,
    video,
    click: click && { x: clampShare(click.x), y: clampShare(click.y) },
    stops: stops?.map(clampShare),
  };
}

/** The screen's pages, at least one, in navigation order. */
export function getScreenPages(screenshot: Screenshot): ScreenPage[] {
  const pages =
    typeof screenshot === "string" ? [screenshot] : screenshot.pages;
  return pages.map((page) =>
    sanitizePage(typeof page === "string" ? { src: page } : page),
  );
}

function getRepeat(repeat: ScreenAnimationOptions["repeat"]) {
  if (repeat === undefined || repeat === "infinite") return "infinite";
  return isPositive(repeat) ? Math.ceil(repeat) : "infinite";
}

function getPointerKind(
  pointer: boolean | undefined,
  isDesktop: boolean,
): PointerKind {
  if (pointer === false) return "none";
  return isDesktop ? "cursor" : "touch";
}

/** The device's screen animation, or `undefined` when it's disabled. */
export function resolveScreenAnimation(
  animation: ProjectMockupOptions["animation"],
  device: MockupDevice,
): ScreenAnimationConfig | undefined {
  if (!animation) return undefined;

  const setting = isDeviceMap(animation) ? animation[device] : animation;
  const options = typeof setting === "string" ? { trigger: setting } : setting;

  if (!options || options.trigger === "disabled") return undefined;

  const isDesktop = device === "desktop";

  return {
    trigger: options.trigger,
    duration: isPositive(options.duration) ? options.duration : undefined,
    speed: isPositive(options.speed) ? options.speed : DEFAULT_SPEED,
    pause:
      options.pause !== undefined && options.pause >= 0
        ? options.pause
        : DEFAULT_PAUSE,
    pointer: getPointerKind(options.pointer, isDesktop),
    transition: options.transition ?? (isDesktop ? "fade" : "slide"),
    repeat: getRepeat(options.repeat),
    returnToTop: options.returnToTop ?? "scroll",
    onLeave: options.onLeave ?? "reset",
  };
}
