import { useEffect, useSyncExternalStore, type RefObject } from "react";

import type { ScreenPage } from "@/content/projects";
import type { ScreenAnimationConfig } from "@/features/portfolio/projects/lib/screenAnimation/config";
import {
  buildScreenScript,
  type ScreenMetrics,
} from "@/features/portfolio/projects/lib/screenAnimation/script";
import { compileScreenTimeline } from "@/features/portfolio/projects/lib/screenAnimation/timeline";

const TRACK_ATTRIBUTE = "data-screen-track";
const PAGE_IMAGE_ATTRIBUTE = "data-screen-page";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const HOVER_QUERY = "(hover: hover)";

/** Share of the screen that must be in the viewport for it to play. */
const VISIBILITY_THRESHOLD = 0.2;
/** Overflow below this share of the screen's height isn't worth scrolling. */
const MIN_SCROLL_RATIO = 0.15;

const REWIND_DURATION = 700;
const REWIND_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Marks an element as the one a timeline track animates. */
export function screenTrackProps(id: string) {
  return { [TRACK_ATTRIBUTE]: id };
}

/** Marks an image as one of the screen's pages, measured for scrolling. */
export const SCREEN_PAGE_IMAGE_PROPS = { [PAGE_IMAGE_ATTRIBUTE]: "" };

function useMatchesMedia(query: string, serverValue: boolean): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** The screen's and its pages' rendered sizes, or `undefined` until every page has loaded. */
function measure(
  screen: HTMLElement,
  images: HTMLImageElement[],
): ScreenMetrics | undefined {
  const { clientWidth: width, clientHeight: height } = screen;
  const isLoaded = images.every(
    (image) => image.complete && image.naturalHeight > 0,
  );
  if (!width || !height || !isLoaded) return undefined;

  return {
    width,
    height,
    pages: images.map(({ offsetHeight }) => {
      const overflow = offsetHeight - height;
      return {
        height: offsetHeight,
        distance: overflow < height * MIN_SCROLL_RATIO ? 0 : overflow,
      };
    }),
  };
}

/** A single page with nothing to scroll has nothing to show either. */
function isStill({ pages }: ScreenMetrics): boolean {
  return pages.length === 1 && pages[0].distance === 0;
}

function readAnimatedProps(element: Element): Keyframe {
  const { opacity, transform } = getComputedStyle(element);
  return { opacity, transform };
}

function getTarget(animation: Animation): Element | null {
  return (animation.effect as KeyframeEffect | null)?.target ?? null;
}

/**
 * Plays the screen's browsing, as scripted from its pages and measured
 * sizes, with every track driven together as one timeline. It plays only
 * while the screen is in view, never with reduced motion, and a hover
 * trigger plays on its own where nothing can hover.
 */
export function useScreenAnimation(
  screenRef: RefObject<HTMLElement | null>,
  pages: ScreenPage[],
  config: ScreenAnimationConfig,
) {
  // Unknown until hydrated, so it starts out still.
  const prefersReducedMotion = useMatchesMedia(REDUCED_MOTION_QUERY, true);
  const canHover = useMatchesMedia(HOVER_QUERY, false);
  // Parents may rebuild these objects on every render; the animation only
  // restarts when their content changes.
  const scriptKey = JSON.stringify({ pages, config });

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen || prefersReducedMotion) return;

    const { pages, config } = JSON.parse(scriptKey) as {
      pages: ScreenPage[];
      config: ScreenAnimationConfig;
    };
    const images = [
      ...screen.querySelectorAll<HTMLImageElement>(
        `img[${PAGE_IMAGE_ATTRIBUTE}]`,
      ),
    ];
    const playsOnHover = config.trigger === "hover" && canHover;
    const resetsOnLeave = config.onLeave === "reset";
    // Hover and focus follow the surrounding `group`, as the mockup's CSS
    // hover effects do: a card's stretched link covers the mockup itself.
    const hoverTarget = screen.closest(".group") ?? screen;

    let animations: Animation[] = [];
    let rewinds: Animation[] = [];
    let passDuration = 0;
    let firstMoveAt = 0;
    let measuredSize = "";
    let isVisible = false;
    let isEngaged = !playsOnHover;

    function seek(time: number) {
      animations.forEach((animation) => {
        animation.currentTime = time;
      });
    }

    function syncPlayback() {
      const shouldPlay = isVisible && isEngaged;
      animations.forEach((animation) =>
        shouldPlay ? animation.play() : animation.pause(),
      );
    }

    function getPassProgress(): number {
      const time = Number(animations[0]?.currentTime ?? 0);
      return passDuration > 0 ? (time % passDuration) / passDuration : 0;
    }

    function cancelRewinds() {
      rewinds.forEach((rewind) => rewind.cancel());
      rewinds = [];
    }

    function cancelAll() {
      cancelRewinds();
      animations.forEach((animation) => animation.cancel());
      animations = [];
    }

    function build() {
      const metrics = measure(screen!, images);
      if (!metrics) return;

      const size = JSON.stringify(metrics);
      if (size === measuredSize) return;
      measuredSize = size;

      const progress = getPassProgress();
      cancelAll();
      if (isStill(metrics)) return;

      const script = buildScreenScript(metrics, pages, config);
      const timeline = compileScreenTimeline(script, config, pages.length);
      passDuration = timeline.duration;
      firstMoveAt = timeline.firstMoveAt;

      animations = Object.entries(timeline.tracks).flatMap(
        ([id, keyframes]) => {
          const element = screen!.querySelector(`[${TRACK_ATTRIBUTE}="${id}"]`);
          if (!element) return [];

          const animation = element.animate(keyframes, {
            duration: timeline.duration,
            iterations: timeline.iterations,
            fill: "both",
          });
          animation.pause();
          return [animation];
        },
      );

      seek(progress * passDuration);
      syncPlayback();
    }

    /** Eases every element from where it is back to how the pass starts. */
    function rewind() {
      const targets = animations.map(getTarget);
      const current = targets.map(
        (target) => target && readAnimatedProps(target),
      );

      animations.forEach((animation) => animation.pause());
      seek(0);

      rewinds = targets.flatMap((target, index) => {
        const from = current[index];
        if (!target || !from) return [];

        const to = readAnimatedProps(target);
        const isUnchanged =
          from.opacity === to.opacity && from.transform === to.transform;
        if (isUnchanged) return [];

        return [
          target.animate([from, to], {
            duration: REWIND_DURATION,
            easing: REWIND_EASING,
          }),
        ];
      });
    }

    function engage() {
      if (isEngaged) return;
      isEngaged = true;
      cancelRewinds();
      // Skips the look at the top so the hover answers right away.
      const isAtStart = Number(animations[0]?.currentTime ?? 0) === 0;
      if (resetsOnLeave || isAtStart) seek(firstMoveAt);
      syncPlayback();
    }

    function release() {
      if (!isEngaged) return;
      isEngaged = false;
      if (resetsOnLeave) rewind();
      else syncPlayback();
    }

    function handleFocusIn(event: Event) {
      const { target } = event;
      if (target instanceof Element && target.matches(":focus-visible")) {
        engage();
      }
    }

    function handleFocusOut(event: Event) {
      const { relatedTarget } = event as FocusEvent;
      if (!hoverTarget.contains(relatedTarget as Node | null)) release();
    }

    const resizeObserver = new ResizeObserver(build);
    resizeObserver.observe(screen);
    images.forEach((image) => {
      resizeObserver.observe(image);
      image.addEventListener("load", build);
    });

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: VISIBILITY_THRESHOLD },
    );
    intersectionObserver.observe(screen);

    if (playsOnHover) {
      hoverTarget.addEventListener("pointerenter", engage);
      hoverTarget.addEventListener("pointerleave", release);
      hoverTarget.addEventListener("focusin", handleFocusIn);
      hoverTarget.addEventListener("focusout", handleFocusOut);
    }

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      images.forEach((image) => image.removeEventListener("load", build));
      hoverTarget.removeEventListener("pointerenter", engage);
      hoverTarget.removeEventListener("pointerleave", release);
      hoverTarget.removeEventListener("focusin", handleFocusIn);
      hoverTarget.removeEventListener("focusout", handleFocusOut);
      cancelAll();
    };
  }, [screenRef, scriptKey, prefersReducedMotion, canHover]);
}
