import type { PageTransition, ScreenPage } from "@/content/projects";
import type { ScreenAnimationConfig } from "@/features/portfolio/projects/lib/screenAnimation/config";

/** A position on the screen, in px from its top left corner. */
export type Point = { x: number; y: number };

export type PageMetrics = {
  /** Rendered height of the screenshot, in px. */
  height: number;
  /** How far it scrolls, in px; 0 when it doesn't need to. */
  distance: number;
};

export type ScreenMetrics = {
  width: number;
  height: number;
  pages: PageMetrics[];
};

/** One step of someone browsing the screen; durations are in seconds. */
export type ScreenAction =
  | { type: "wait"; duration: number }
  | {
      type: "scroll";
      page: number;
      /** Scroll offset reached, in px. */
      offset: number;
      duration: number;
      easing: string;
    }
  /** Moves the cursor. */
  | { type: "move"; to: Point; duration: number }
  /** Drags a finger across the screen. */
  | { type: "swipe"; from: Point; to: Point; duration: number }
  /** Clicks or taps. */
  | { type: "press"; at: Point }
  | { type: "navigate"; to: number; transition?: PageTransition }
  | { type: "together"; actions: ScreenAction[] };

export type ScreenScript = {
  /** Where the pointer rests as each pass starts. */
  pointerStart: Point;
  /** Its first action is always the look at the top of the first page. */
  actions: ScreenAction[];
};

// Uneven flicks of under a screen, each easing in and settling out, with
// reading pauses of varied length between them.
const STEP_SIZES = [0.72, 0.9, 0.58, 0.84, 0.66];
const PAUSE_FACTORS = [1, 0.67, 1.33, 0.83, 1.11];
const WHEEL_EASINGS = [
  "cubic-bezier(0.37, 0, 0.2, 1)",
  "cubic-bezier(0.3, 0.1, 0.12, 1)",
];
/** A swipe launches the page at once and lets it glide to a stop. */
const SWIPE_EASING = "cubic-bezier(0.15, 0.55, 0.25, 1)";
const MIN_STEP_DURATION = 0.5;
/** A remaining step shorter than this share of a screen joins the previous one. */
const MIN_STEP_SIZE = 0.25;

const TOP_PAUSE = 1;
/** A look at a page that just opened. */
const ARRIVAL_PAUSE = 0.9;
const BOTTOM_PAUSE = 1.6;
/** Settling on the click target before pressing. */
const AIM_PAUSE = 0.3;
const AFTER_PRESS_PAUSE = 0.12;

const RETURN_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";
const RETURN_BASE_DURATION = 0.9;
/** Seconds per screen of distance, on top of the base. */
const RETURN_DURATION_PER_SCREEN = 0.2;

/** Screens browsed before clicking, on a page without a click position. */
const BROWSE_SCREENS = 1.2;
/** Where on the screen a click lands when the page doesn't set one, as shares of its size, varied from page to page. */
const DEFAULT_CLICKS: Point[] = [
  { x: 0.5, y: 0.55 },
  { x: 0.36, y: 0.47 },
  { x: 0.63, y: 0.6 },
];
/** A click target outside this band of the screen's height is scrolled into view first. */
const VISIBLE_BAND = { top: 0.18, bottom: 0.82 };

/** Where the cursor idles while reading, as shares of the screen's size. */
const CURSOR_RESTS: Point[] = [
  { x: 0.7, y: 0.42 },
  { x: 0.56, y: 0.64 },
  { x: 0.78, y: 0.58 },
  { x: 0.62, y: 0.34 },
];

/** Where a swiping finger lands, as shares of the screen's size. */
const SWIPE_START = { x: 0.62, y: 0.74 };
/** The finger travels this share of the scrolled distance, up to the max share of the screen. */
const SWIPE_TRAVEL_RATIO = 0.6;
const SWIPE_MAX_TRAVEL = 0.42;
/** The finger lifts this far into the scroll; the page glides the rest. */
const SWIPE_SHARE = 0.5;

function splitIntoSteps(distance: number, viewport: number): number[] {
  const steps: number[] = [];
  let remaining = distance;

  while (remaining > 0) {
    const size = STEP_SIZES[steps.length % STEP_SIZES.length] * viewport;
    const step = Math.min(remaining, size);
    steps.push(step);
    remaining -= step;
  }

  const last = steps.at(-1) ?? 0;
  if (steps.length > 1 && last < MIN_STEP_SIZE * viewport) {
    steps.pop();
    steps[steps.length - 1] += last;
  }

  return steps;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Longer moves take longer, but less than proportionally, as with a hand. */
function getMoveDuration(from: Point, to: Point, width: number): number {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return clamp(0.45 + (distance / width) * 0.55, 0.5, 1.1);
}

/**
 * Scripts one pass of someone browsing the screen's pages: a look at the
 * top, flicks down with reading pauses (the cursor idling, or a finger
 * swiping), then on each page but the last a move to its click, a press and
 * the next page; the last page is read to its end before heading back.
 */
export function buildScreenScript(
  metrics: ScreenMetrics,
  pages: ScreenPage[],
  config: ScreenAnimationConfig,
): ScreenScript {
  const { width, height: viewport } = metrics;
  const usesCursor = config.pointer === "cursor";
  const usesTouch = config.pointer === "touch";

  const toScreen = ({ x, y }: Point): Point => ({
    x: x * width,
    y: y * viewport,
  });

  const actions: ScreenAction[] = [];
  const pointerStart = toScreen(CURSOR_RESTS[0]);
  let pointer = pointerStart;
  let restIndex = 0;
  let variation = 0;
  let offset = 0;

  function moveTo(to: Point, maxDuration = Infinity): ScreenAction {
    const duration = Math.min(maxDuration, getMoveDuration(pointer, to, width));
    pointer = to;
    return { type: "move", to, duration };
  }

  /** Waits, the cursor drifting to its next resting spot when `drift` is set. */
  function pause(duration: number, drift: boolean) {
    const wait: ScreenAction = { type: "wait", duration };

    if (!usesCursor || !drift) {
      actions.push(wait);
      return;
    }

    restIndex += 1;
    const rest = toScreen(CURSOR_RESTS[restIndex % CURSOR_RESTS.length]);
    actions.push({
      type: "together",
      actions: [wait, moveTo(rest, duration * 0.8)],
    });
  }

  function readingPause(): number {
    return config.pause * PAUSE_FACTORS[variation % PAUSE_FACTORS.length];
  }

  function swipe(
    direction: number,
    size: number,
    duration: number,
  ): ScreenAction {
    const travel = Math.min(
      SWIPE_MAX_TRAVEL * viewport,
      size * SWIPE_TRAVEL_RATIO,
    );
    const low = toScreen(SWIPE_START);
    const high = { x: low.x - width * 0.02, y: low.y - travel };
    const [from, to] = direction > 0 ? [low, high] : [high, low];
    return { type: "swipe", from, to, duration: duration * SWIPE_SHARE };
  }

  /** Scrolls the page to `target` in flicks, with reading pauses between them. */
  function scrollTo(page: number, target: number) {
    const direction = Math.sign(target - offset);
    const steps = splitIntoSteps(Math.abs(target - offset), viewport);

    steps.forEach((size, index) => {
      offset += direction * size;
      const duration = Math.max(
        MIN_STEP_DURATION,
        (size / viewport) ** 0.8 / config.speed,
      );
      const scroll: ScreenAction = {
        type: "scroll",
        page,
        offset,
        duration,
        easing: usesTouch
          ? SWIPE_EASING
          : WHEEL_EASINGS[variation % WHEEL_EASINGS.length],
      };

      actions.push(
        usesTouch
          ? {
              type: "together",
              actions: [scroll, swipe(direction, size, duration)],
            }
          : scroll,
      );
      if (index < steps.length - 1) pause(readingPause(), index % 2 === 1);
      variation += 1;
    });
  }

  /** Scrolls through `targets` in order, pausing to read at all but the last. */
  function browse(page: number, targets: number[]) {
    targets.forEach((target, index) => {
      scrollTo(page, target);
      if (index < targets.length - 1) pause(readingPause(), true);
    });
  }

  function getStops(page: ScreenPage, distance: number): number[] | undefined {
    return page.stops?.map((stop) => clamp(stop, 0, 1) * distance);
  }

  function getDefaultClick(index: number): Point {
    const click = DEFAULT_CLICKS[index % DEFAULT_CLICKS.length];
    return { x: click.x * width, y: offset + click.y * viewport };
  }

  /** Brings the page's click target into view and returns where it is on the screen. */
  function aimAt(
    page: ScreenPage,
    index: number,
    { height, distance }: PageMetrics,
  ): Point {
    const target = page.click
      ? { x: page.click.x * width, y: page.click.y * height }
      : getDefaultClick(index);
    const screenY = target.y - offset;
    const isInView =
      screenY >= VISIBLE_BAND.top * viewport &&
      screenY <= VISIBLE_BAND.bottom * viewport;

    if (!isInView) {
      scrollTo(index, clamp(target.y - viewport / 2, 0, distance));
      pause(readingPause(), false);
    }

    return { x: target.x, y: target.y - offset };
  }

  function openNextPage(page: ScreenPage, index: number, metrics: PageMetrics) {
    const stops = getStops(page, metrics.distance);
    const targets =
      stops ??
      (page.click
        ? []
        : [Math.min(metrics.distance, BROWSE_SCREENS * viewport)]);

    browse(
      index,
      targets.filter((target) => target > 0),
    );
    if (targets.some((target) => target > 0)) pause(readingPause(), true);

    const point = aimAt(page, index, metrics);
    if (usesCursor) actions.push(moveTo(point));
    actions.push(
      { type: "wait", duration: AIM_PAUSE },
      { type: "press", at: point },
      { type: "wait", duration: AFTER_PRESS_PAUSE },
      { type: "navigate", to: index + 1 },
    );
    offset = 0;
  }

  function readToEnd(
    page: ScreenPage,
    index: number,
    { distance }: PageMetrics,
  ) {
    const targets = getStops(page, distance) ?? [distance];
    browse(
      index,
      targets.filter((target) => target > 0),
    );
    pause(BOTTOM_PAUSE, false);
  }

  function returnToStart() {
    if (config.returnToTop === "none") return;

    const isSmooth = config.returnToTop === "scroll";
    const isFlow = pages.length > 1;
    const back: ScreenAction = isFlow
      ? { type: "navigate", to: 0, transition: isSmooth ? undefined : "none" }
      : {
          type: "scroll",
          page: 0,
          offset: 0,
          duration: isSmooth
            ? RETURN_BASE_DURATION +
              (offset / viewport) * RETURN_DURATION_PER_SCREEN
            : 0,
          easing: RETURN_EASING,
        };
    const pointerBack = usesCursor
      ? [moveTo(pointerStart, isSmooth ? Infinity : 0)]
      : [];

    actions.push({ type: "together", actions: [back, ...pointerBack] });
    offset = 0;
  }

  pause(TOP_PAUSE, false);

  pages.forEach((page, index) => {
    const pageMetrics = metrics.pages[index];
    const isLast = index === pages.length - 1;

    if (index > 0) pause(ARRIVAL_PAUSE, true);

    if (isLast) readToEnd(page, index, pageMetrics);
    else openNextPage(page, index, pageMetrics);
  });

  returnToStart();

  return { pointerStart, actions };
}
