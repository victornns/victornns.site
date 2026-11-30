import { useEffect, useSyncExternalStore, type RefObject } from "react";

import {
  buildScrollTimeline,
  type ScrollAnimationConfig,
} from "@/features/portfolio/projects/lib/scrollAnimation";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const HOVER_QUERY = "(hover: hover)";

/** Share of the screen that must be in the viewport for it to play. */
const VISIBILITY_THRESHOLD = 0.2;
/** Overflow below this share of the screen's height isn't worth scrolling. */
const MIN_SCROLL_RATIO = 0.15;

const REWIND_DURATION = 700;
const REWIND_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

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

/** How far into its current pass the animation is, from 0 to 1. */
function getPassProgress(animation: Animation, passDuration: number): number {
  const time = Number(animation.currentTime ?? 0);
  return passDuration > 0 ? (time % passDuration) / passDuration : 0;
}

/**
 * Scrolls `image` within `viewport` by however much taller it renders, as
 * configured. It plays only while the screen is in view, never with reduced
 * motion, and a hover trigger plays on its own where nothing can hover.
 */
export function useScrollAnimation(
  viewportRef: RefObject<HTMLElement | null>,
  imageRef: RefObject<HTMLElement | null>,
  { trigger, duration, speed, repeat, returnToTop }: ScrollAnimationConfig,
) {
  // Unknown until hydrated, so it starts out still.
  const prefersReducedMotion = useMatchesMedia(REDUCED_MOTION_QUERY, true);
  const canHover = useMatchesMedia(HOVER_QUERY, false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const image = imageRef.current;
    if (!viewport || !image || prefersReducedMotion) return;

    const config = { trigger, duration, speed, repeat, returnToTop };
    const playsOnHover = trigger === "hover" && canHover;
    // Hover and focus follow the surrounding `group`, as the mockup's CSS
    // hover effects do: a card's stretched link covers the mockup itself.
    const hoverTarget = viewport.closest(".group") ?? viewport;

    let animation: Animation | undefined;
    let rewindAnimation: Animation | undefined;
    let passDuration = 0;
    let firstMoveAt = 0;
    let measuredSize = "";
    let isVisible = false;
    let isEngaged = !playsOnHover;

    function syncPlayback() {
      if (!animation) return;
      if (isVisible && isEngaged) animation.play();
      else animation.pause();
    }

    function build() {
      const viewportHeight = viewport!.clientHeight;
      const distance = image!.offsetHeight - viewportHeight;
      const size = `${distance}:${viewportHeight}`;
      if (size === measuredSize) return;
      measuredSize = size;

      const progress = animation ? getPassProgress(animation, passDuration) : 0;
      animation?.cancel();
      animation = undefined;

      if (distance < viewportHeight * MIN_SCROLL_RATIO) return;

      const timeline = buildScrollTimeline(distance, viewportHeight, config);
      passDuration = timeline.duration;
      firstMoveAt = timeline.firstMoveAt;
      animation = image!.animate(timeline.keyframes, {
        duration: timeline.duration,
        iterations: timeline.iterations,
        fill: "forwards",
      });
      animation.pause();
      animation.currentTime = progress * timeline.duration;
      syncPlayback();
    }

    function rewind() {
      if (!animation) return;

      const currentTransform = getComputedStyle(image!).transform;
      animation.pause();
      animation.currentTime = 0;

      if (currentTransform !== "none") {
        rewindAnimation = image!.animate(
          [
            { transform: currentTransform },
            { transform: "translate3d(0, 0, 0)" },
          ],
          { duration: REWIND_DURATION, easing: REWIND_EASING },
        );
      }
    }

    function engage() {
      if (isEngaged) return;
      isEngaged = true;
      rewindAnimation?.cancel();
      // Skips the look at the top so the hover answers right away.
      if (animation) animation.currentTime = firstMoveAt;
      syncPlayback();
    }

    function release() {
      if (!isEngaged) return;
      isEngaged = false;
      rewind();
    }

    function handleFocusIn(event: Event) {
      if (
        event.target instanceof Element &&
        event.target.matches(":focus-visible")
      ) {
        engage();
      }
    }

    function handleFocusOut(event: FocusEvent) {
      if (!hoverTarget.contains(event.relatedTarget as Node | null)) release();
    }

    const resizeObserver = new ResizeObserver(build);
    resizeObserver.observe(viewport);
    resizeObserver.observe(image);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: VISIBILITY_THRESHOLD },
    );
    intersectionObserver.observe(viewport);

    if (playsOnHover) {
      hoverTarget.addEventListener("pointerenter", engage);
      hoverTarget.addEventListener("pointerleave", release);
      hoverTarget.addEventListener("focusin", handleFocusIn);
      hoverTarget.addEventListener("focusout", handleFocusOut as EventListener);
    }

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      hoverTarget.removeEventListener("pointerenter", engage);
      hoverTarget.removeEventListener("pointerleave", release);
      hoverTarget.removeEventListener("focusin", handleFocusIn);
      hoverTarget.removeEventListener(
        "focusout",
        handleFocusOut as EventListener,
      );
      image.getAnimations().forEach((running) => running.cancel());
    };
  }, [
    viewportRef,
    imageRef,
    trigger,
    duration,
    speed,
    repeat,
    returnToTop,
    prefersReducedMotion,
    canHover,
  ]);
}
