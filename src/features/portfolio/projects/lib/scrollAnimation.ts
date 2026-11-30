import type {
  MockupDevice,
  ProjectMockupOptions,
  ScrollAnimation,
  ScrollAnimationOptions,
} from "@/content/projects";

/** A device's scroll animation with every default applied; only enabled ones exist. */
export type ScrollAnimationConfig = Required<
  Omit<ScrollAnimationOptions, "trigger" | "duration">
> & {
  trigger: "autoplay" | "hover";
  duration?: number;
};

export type ScrollTimeline = {
  keyframes: Keyframe[];
  /** Milliseconds of one pass. */
  duration: number;
  /** Milliseconds into a pass when the first move starts, after the look at the top. */
  firstMoveAt: number;
  iterations: number;
};

type Segment = {
  /** Scroll offset reached at the end of the segment, in px. */
  offset: number;
  /** Seconds. */
  duration: number;
  /** Easing towards `offset`; a pause keeps the offset and needs none. */
  easing?: string;
};

const DEFAULT_SPEED = 0.6;

// Each pass reads like someone browsing: a look at the top, uneven flicks of
// under a screen, each easing in and settling out, short reading pauses
// between them, and a longer stop at the end before heading back up.
const STEP_SIZES = [0.72, 0.9, 0.58, 0.84, 0.66];
const READING_PAUSES = [0.9, 0.6, 1.2, 0.75, 1];
const SCROLL_EASINGS = [
  "cubic-bezier(0.37, 0, 0.2, 1)",
  "cubic-bezier(0.3, 0.1, 0.12, 1)",
];
const TOP_PAUSE = 1;
const BOTTOM_PAUSE = 1.6;
const MIN_STEP_DURATION = 0.5;
/** A remaining step shorter than this share of a screen joins the previous one. */
const MIN_STEP_SIZE = 0.25;

const RETURN_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";
const RETURN_BASE_DURATION = 0.9;
/** Seconds per screen of distance, on top of the base. */
const RETURN_DURATION_PER_SCREEN = 0.2;

function isDeviceMap(
  scroll: NonNullable<ProjectMockupOptions["scroll"]>,
): scroll is Partial<Record<MockupDevice, ScrollAnimation>> {
  return typeof scroll === "object" && !("trigger" in scroll);
}

/** The device's scroll animation, or `undefined` when it's disabled. */
export function resolveScrollAnimation(
  scroll: ProjectMockupOptions["scroll"],
  device: MockupDevice,
): ScrollAnimationConfig | undefined {
  if (!scroll) return undefined;

  const animation = isDeviceMap(scroll) ? scroll[device] : scroll;
  const options =
    typeof animation === "string" ? { trigger: animation } : animation;

  if (!options || options.trigger === "disabled") return undefined;

  return {
    trigger: options.trigger,
    duration: options.duration,
    speed: options.speed ?? DEFAULT_SPEED,
    repeat: options.repeat ?? "infinite",
    returnToTop: options.returnToTop ?? "scroll",
  };
}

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

function buildSegments(
  distance: number,
  viewport: number,
  { speed, returnToTop }: ScrollAnimationConfig,
): Segment[] {
  const steps = splitIntoSteps(distance, viewport);
  const segments: Segment[] = [{ offset: 0, duration: TOP_PAUSE }];
  let offset = 0;

  steps.forEach((step, index) => {
    const isLast = index === steps.length - 1;
    offset += step;

    // Longer flicks cover more ground per second, as with a real swipe.
    const scrollDuration = Math.max(
      MIN_STEP_DURATION,
      (step / viewport) ** 0.8 / speed,
    );

    segments.push(
      {
        offset,
        duration: scrollDuration,
        easing: SCROLL_EASINGS[index % SCROLL_EASINGS.length],
      },
      {
        offset,
        duration: isLast
          ? BOTTOM_PAUSE
          : READING_PAUSES[index % READING_PAUSES.length],
      },
    );
  });

  if (returnToTop === "scroll") {
    segments.push({
      offset: 0,
      duration:
        RETURN_BASE_DURATION +
        (distance / viewport) * RETURN_DURATION_PER_SCREEN,
      easing: RETURN_EASING,
    });
  } else if (returnToTop === "jump") {
    segments.push({ offset: 0, duration: 0 });
  }

  return segments;
}

function toTransform(offset: number): string {
  return `translate3d(0, ${-offset}px, 0)`;
}

/**
 * One pass of the scroll down `distance` px of a screenshot shown in a
 * `viewport` px tall screen, as Web Animations keyframes, where each
 * keyframe's easing shapes the move to the next one.
 */
export function buildScrollTimeline(
  distance: number,
  viewport: number,
  config: ScrollAnimationConfig,
): ScrollTimeline {
  const segments = buildSegments(distance, viewport, config);
  const naturalDuration = segments.reduce(
    (total, segment) => total + segment.duration,
    0,
  );
  const duration = config.duration ?? naturalDuration;
  const timeScale = duration / naturalDuration;

  const keyframes: Keyframe[] = [
    {
      offset: 0,
      transform: toTransform(0),
      easing: segments[0].easing ?? "linear",
    },
  ];
  let elapsed = 0;

  segments.forEach((segment, index) => {
    elapsed += segment.duration * timeScale;
    keyframes.push({
      offset: Math.min(elapsed / duration, 1),
      transform: toTransform(segment.offset),
      easing: segments[index + 1]?.easing ?? "linear",
    });
  });

  return {
    keyframes,
    duration: duration * 1000,
    firstMoveAt: segments[0].duration * timeScale * 1000,
    iterations: config.repeat === "infinite" ? Infinity : config.repeat,
  };
}
