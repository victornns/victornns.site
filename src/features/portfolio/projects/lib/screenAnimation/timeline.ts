import type { PageTransition } from "@/content/projects";
import type { ScreenAnimationConfig } from "@/features/portfolio/projects/lib/screenAnimation/config";
import type {
  Point,
  ScreenAction,
  ScreenScript,
} from "@/features/portfolio/projects/lib/screenAnimation/script";

/** Ids of the animated elements, each driven by its own track of keyframes. */
export const SCREEN_TRACKS = {
  /** A page's visibility, and its slide while it changes. */
  page: (index: number) => `page-${index}`,
  /** A page's scroll offset. */
  scroll: (index: number) => `scroll-${index}`,
  /** Split in two so a move eases differently across and down, curving its path. */
  pointerX: "pointer-x",
  pointerY: "pointer-y",
  /** The cursor or finger itself: its visibility and press. */
  pointerBody: "pointer-body",
  /** The ring spreading out from a click or tap. */
  ripple: "ripple",
} as const;

export type ScreenTimeline = {
  /** Keyframes of each animated element by track id, all spanning one pass. */
  tracks: Record<string, Keyframe[]>;
  /** Milliseconds of one pass. */
  duration: number;
  /** Milliseconds into a pass when the first move starts, after the look at the top. */
  firstMoveAt: number;
  iterations: number;
};

type Props = Record<string, string | number>;

type Frame = {
  /** Seconds. */
  time: number;
  props: Props;
  /** Shapes the change towards the next frame. */
  easing?: string;
};

const MOVE_X_EASING = "cubic-bezier(0.45, 0, 0.2, 1)";
const MOVE_Y_EASING = "cubic-bezier(0.3, 0.15, 0.25, 1)";
const SWIPE_MOVE_EASING = "cubic-bezier(0.3, 0, 0.4, 1)";
const SETTLE_EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// Seconds.
const CLICK = { down: 0.09, up: 0.14, ripple: 0.45 };
const TAP = { appear: 0.12, hold: 0.1, lift: 0.18, ripple: 0.46 };
const SWIPE_APPEAR = 0.1;
// A page change on a desktop blanks briefly, as a browser loading the next page.
const FADE = { out: 0.18, blank: 0.1, in: 0.32 };
const SLIDE = 0.5;
/** How far a page shifts behind the one sliding over it, in % of its width. */
const SLIDE_PARALLAX = -25;

const pageProps = (visible: boolean, shift = 0): Props => ({
  opacity: visible ? 1 : 0,
  transform: `translate3d(${shift}%, 0, 0)`,
});
const scrollProps = (offset: number): Props => ({
  transform: `translate3d(0, ${-offset}px, 0)`,
});
const xProps = (x: number): Props => ({
  transform: `translate3d(${x}px, 0, 0)`,
});
const yProps = (y: number): Props => ({
  transform: `translate3d(0, ${y}px, 0)`,
});
const presenceProps = (opacity: number, scale: number): Props => ({
  opacity,
  transform: `scale(${scale})`,
});

class Track {
  readonly frames: Frame[];

  constructor(initial: Props) {
    this.frames = [{ time: 0, props: initial }];
  }

  private get last(): Frame {
    return this.frames[this.frames.length - 1];
  }

  /** Keeps the current props until `time`. */
  hold(time: number) {
    if (time > this.last.time) {
      this.frames.push({ time, props: this.last.props });
    }
  }

  /** Changes to `props` between `start` and `end`; at once when they're equal. */
  to(start: number, end: number, props: Props, easing = "linear") {
    const from = Math.max(start, this.last.time);
    this.hold(from);
    this.last.easing = easing;
    this.frames.push({ time: Math.max(end, from), props });
  }

  set(time: number, props: Props) {
    this.to(time, time, props);
  }
}

type Compiled = {
  tracks: Map<string, Track>;
  total: number;
  firstMoveAt: number;
};

function compile(
  { pointerStart, actions }: ScreenScript,
  config: ScreenAnimationConfig,
  pageCount: number,
  timeScale: number,
): Compiled {
  const tracks = new Map<string, Track>();
  const seconds = (value: number) => value * timeScale;
  let currentPage = 0;

  for (let index = 0; index < pageCount; index += 1) {
    tracks.set(SCREEN_TRACKS.page(index), new Track(pageProps(index === 0)));
    tracks.set(SCREEN_TRACKS.scroll(index), new Track(scrollProps(0)));
  }

  const hasPointer = config.pointer !== "none";
  if (hasPointer) {
    const isCursor = config.pointer === "cursor";
    tracks.set(SCREEN_TRACKS.pointerX, new Track(xProps(pointerStart.x)));
    tracks.set(SCREEN_TRACKS.pointerY, new Track(yProps(pointerStart.y)));
    tracks.set(
      SCREEN_TRACKS.pointerBody,
      new Track(isCursor ? presenceProps(1, 1) : presenceProps(0, 1.2)),
    );
    tracks.set(SCREEN_TRACKS.ripple, new Track(presenceProps(0, 0.3)));
  }

  const track = (id: string) => tracks.get(id)!;

  function placePointer(time: number, { x, y }: Point) {
    track(SCREEN_TRACKS.pointerX).set(time, xProps(x));
    track(SCREEN_TRACKS.pointerY).set(time, yProps(y));
  }

  function movePointer(
    start: number,
    end: number,
    { x, y }: Point,
    easings: [string, string],
  ) {
    track(SCREEN_TRACKS.pointerX).to(start, end, xProps(x), easings[0]);
    track(SCREEN_TRACKS.pointerY).to(start, end, yProps(y), easings[1]);
  }

  function ripple(
    start: number,
    duration: number,
    opacity: number,
    scale: number,
  ) {
    const ring = track(SCREEN_TRACKS.ripple);
    ring.set(start, presenceProps(opacity, 0.3));
    ring.to(start, start + duration, presenceProps(0, scale), SETTLE_EASING);
  }

  function click(start: number): number {
    const body = track(SCREEN_TRACKS.pointerBody);
    const down = start + seconds(CLICK.down);
    const up = down + seconds(CLICK.up);

    body.to(start, down, presenceProps(1, 0.82), "ease-out");
    body.to(down, up, presenceProps(1, 1), "ease-in-out");
    ripple(start, seconds(CLICK.ripple), 0.5, 1.6);
    return up;
  }

  function tap(start: number, at: Point): number {
    const body = track(SCREEN_TRACKS.pointerBody);
    const shown = start + seconds(TAP.appear);
    const pressed = shown + seconds(TAP.hold);
    const lifted = pressed + seconds(TAP.lift);

    placePointer(start, at);
    body.set(start, presenceProps(0, 1.25));
    body.to(start, shown, presenceProps(1, 1), "ease-out");
    body.to(shown, pressed, presenceProps(1, 0.88), "ease-in-out");
    body.to(pressed, lifted, presenceProps(0, 1), "ease-in");
    ripple(shown, seconds(TAP.ripple), 0.45, 1.8);
    return lifted;
  }

  function swipe(start: number, end: number, from: Point, to: Point) {
    const body = track(SCREEN_TRACKS.pointerBody);
    const duration = end - start;

    placePointer(start, from);
    body.set(start, presenceProps(0, 1.15));
    body.to(
      start,
      start + Math.min(seconds(SWIPE_APPEAR), duration * 0.25),
      presenceProps(1, 1),
      "ease-out",
    );
    movePointer(start, end, to, [SWIPE_MOVE_EASING, SWIPE_MOVE_EASING]);
    body.to(start + duration * 0.7, end, presenceProps(0, 0.92), "ease-in");
  }

  function navigate(
    to: number,
    transition: PageTransition,
    start: number,
  ): number {
    const from = currentPage;
    if (to === from) return start;

    const leaving = track(SCREEN_TRACKS.page(from));
    const entering = track(SCREEN_TRACKS.page(to));
    currentPage = to;

    // A page always opens at its top; it's hidden until then.
    track(SCREEN_TRACKS.scroll(to)).set(start, scrollProps(0));

    if (transition === "none") {
      leaving.set(start, pageProps(false));
      entering.set(start, pageProps(true));
      return start;
    }

    if (transition === "fade") {
      const out = start + seconds(FADE.out);
      const shown = out + seconds(FADE.blank);
      const end = shown + seconds(FADE.in);
      leaving.to(start, out, pageProps(false), "ease-in");
      entering.to(shown, end, pageProps(true), "ease-out");
      return end;
    }

    // Going forward, the next page slides in over this one; going back, this
    // one slides away to uncover the previous page, as in app navigation.
    const end = start + seconds(SLIDE);
    const isForward = to > from;
    entering.set(start, pageProps(true, isForward ? 100 : SLIDE_PARALLAX));
    entering.to(start, end, pageProps(true), SETTLE_EASING);
    leaving.to(
      start,
      end,
      pageProps(true, isForward ? SLIDE_PARALLAX : 100),
      SETTLE_EASING,
    );
    leaving.set(end, pageProps(false));
    return end;
  }

  function run(action: ScreenAction, start: number): number {
    switch (action.type) {
      case "wait":
        return start + seconds(action.duration);

      case "scroll": {
        const end = start + seconds(action.duration);
        track(SCREEN_TRACKS.scroll(action.page)).to(
          start,
          end,
          scrollProps(action.offset),
          action.easing,
        );
        return end;
      }

      case "move": {
        const end = start + seconds(action.duration);
        if (config.pointer === "cursor") {
          movePointer(start, end, action.to, [MOVE_X_EASING, MOVE_Y_EASING]);
        }
        return end;
      }

      case "swipe": {
        const end = start + seconds(action.duration);
        if (config.pointer === "touch")
          swipe(start, end, action.from, action.to);
        return end;
      }

      case "press":
        if (config.pointer === "cursor") return click(start);
        if (config.pointer === "touch") return tap(start, action.at);
        return start + seconds(CLICK.down + CLICK.up);

      case "navigate":
        return navigate(
          action.to,
          action.transition ?? config.transition,
          start,
        );

      case "together":
        return Math.max(
          start,
          ...action.actions.map((member) => run(member, start)),
        );
    }
  }

  let time = 0;
  let firstMoveAt = 0;

  actions.forEach((action, index) => {
    time = run(action, time);
    if (index === 0) firstMoveAt = time;
  });

  return { tracks, total: time, firstMoveAt };
}

function toKeyframes(track: Track, total: number): Keyframe[] {
  track.hold(total);
  return track.frames.map(({ time, props, easing }) => ({
    ...props,
    offset: Math.min(time / total, 1),
    easing: easing ?? "linear",
  }));
}

/**
 * Compiles a screen's script into one keyframe track per animated element,
 * all on the same timeline so pages, scrolling and pointer stay in sync.
 */
export function compileScreenTimeline(
  script: ScreenScript,
  config: ScreenAnimationConfig,
  pageCount: number,
): ScreenTimeline {
  const natural = compile(script, config, pageCount, 1);
  const timeScale = config.duration ? config.duration / natural.total : 1;
  const { tracks, total, firstMoveAt } =
    timeScale === 1 ? natural : compile(script, config, pageCount, timeScale);

  return {
    tracks: Object.fromEntries(
      [...tracks].map(([id, track]) => [id, toKeyframes(track, total)]),
    ),
    duration: total * 1000,
    firstMoveAt: firstMoveAt * 1000,
    iterations: config.repeat === "infinite" ? Infinity : config.repeat,
  };
}
