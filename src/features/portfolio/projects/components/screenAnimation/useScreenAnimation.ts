import { useEffect, useRef, useState, type RefObject } from "react";

import type { ScreenPage } from "@/content/projects";
import {
  isStill,
  loadPages,
  measureScreen,
} from "@/features/portfolio/projects/components/screenAnimation/loadScreen";
import { getPageImages } from "@/features/portfolio/projects/components/screenAnimation/screenDom";
import { useScreenMotion } from "@/features/portfolio/projects/components/screenAnimation/ScreenMotionControl";
import { ScreenPlayback } from "@/features/portfolio/projects/components/screenAnimation/screenPlayback";
import {
  useCanHover,
  usePrefersReducedMotion,
} from "@/features/portfolio/projects/components/screenAnimation/useMediaQuery";
import type { ScreenAnimationConfig } from "@/features/portfolio/projects/lib/screenAnimation/config";
import { buildScreenScript } from "@/features/portfolio/projects/lib/screenAnimation/script";
import { compileScreenTimeline } from "@/features/portfolio/projects/lib/screenAnimation/timeline";

/** Share of the screen that must be in the viewport for it to play. */
const VISIBILITY_THRESHOLD = 0.2;

/**
 * Plays the screen's browsing, scripted from its pages and measured sizes.
 * It plays only while the screen is in view, not paused by the visitor and
 * not behind an open dialog, never with reduced motion, and a hover trigger
 * plays on its own where nothing can hover. A flow's other pages are only
 * wanted once it would first play, so a screen nobody hovers or scrolls to
 * never downloads them: the screen renders them when this returns `true`,
 * and its timeline starts once they have loaded.
 */
export function useScreenAnimation(
  screenRef: RefObject<HTMLElement | null>,
  pages: ScreenPage[],
  config: ScreenAnimationConfig,
): boolean {
  const [wantsAllPages, setWantsAllPages] = useState(pages.length === 1);
  const prefersReducedMotion = usePrefersReducedMotion();
  const canHover = useCanHover();
  const { isPaused: isPausedByVisitor, registerPlayback } = useScreenMotion();
  const isPausedRef = useRef(isPausedByVisitor);
  const syncRef = useRef<() => void>(undefined);
  // Parents may rebuild these objects on every render; the animation only
  // restarts when their content changes.
  const scriptKey = JSON.stringify({ pages, config });

  useEffect(() => {
    isPausedRef.current = isPausedByVisitor;
    syncRef.current?.();
  }, [isPausedByVisitor]);

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen || prefersReducedMotion) return;

    const { pages, config } = JSON.parse(scriptKey) as {
      pages: ScreenPage[];
      config: ScreenAnimationConfig;
    };
    const images = getPageImages(screen);
    const hasAllPages = images.length === pages.length;
    const playsOnHover = config.trigger === "hover" && canHover;
    const resetsOnLeave = config.onLeave === "reset";
    // Hover and focus follow the surrounding `group`, as the mockup's CSS
    // hover effects do: a card's stretched link covers the mockup itself.
    const hoverTarget = screen.closest(".group") ?? screen;

    let playback: ScreenPlayback | undefined;
    let unregisterPlayback: (() => void) | undefined;
    let measuredSize = "";
    let latestBuild = 0;
    let isVisible = false;
    // Already engaged when this restarts under a pointer that hasn't moved,
    // or on a focused link, as it does once the other pages are rendered.
    let isEngaged =
      !playsOnHover ||
      hoverTarget.matches(":hover") ||
      hoverTarget.querySelector(":focus-visible") !== null;

    // A dialog's scroll lock marks the body; screens outside the dialog are
    // behind its overlay, where playing them only costs repaints.
    const isBehindDialog = () =>
      document.body.hasAttribute("data-scroll-locked") &&
      !screen.closest("[role=dialog]");

    function sync() {
      const shouldPlay =
        isVisible && isEngaged && !isPausedRef.current && !isBehindDialog();
      if (!hasAllPages) {
        if (shouldPlay) setWantsAllPages(true);
        return;
      }
      playback?.setPlaying(shouldPlay);
    }
    syncRef.current = sync;

    async function build() {
      const buildId = ++latestBuild;
      if (!hasAllPages) return;
      const isLoaded = await loadPages(images);
      if (buildId !== latestBuild || !isLoaded) return;

      const metrics = measureScreen(screen!, images);
      const size = JSON.stringify(metrics);
      if (!metrics || size === measuredSize) return;
      measuredSize = size;

      const progress = playback?.progress ?? 0;
      stopPlayback();
      if (isStill(metrics)) return;

      const script = buildScreenScript(metrics, pages, config);
      playback = new ScreenPlayback(
        screen!,
        compileScreenTimeline(script, config, pages.length),
      );
      playback.seekToProgress(progress);
      // Built in answer to a hover, it skips the look at the top as engaging does.
      if (playsOnHover && isEngaged && !progress) playback.startAtFirstMove();
      unregisterPlayback = registerPlayback();
      sync();
    }

    function stopPlayback() {
      playback?.cancel();
      playback = undefined;
      unregisterPlayback?.();
      unregisterPlayback = undefined;
    }

    function engage() {
      if (isEngaged) return;
      isEngaged = true;
      if (resetsOnLeave || playback?.isAtStart) playback?.startAtFirstMove();
      sync();
    }

    function release() {
      if (!isEngaged) return;
      isEngaged = false;
      if (resetsOnLeave) playback?.rewind();
      else sync();
    }

    function handleFocusIn({ target }: Event) {
      if (target instanceof Element && target.matches(":focus-visible")) {
        engage();
      }
    }

    function handleFocusOut(event: Event) {
      const { relatedTarget } = event as FocusEvent;
      if (!hoverTarget.contains(relatedTarget as Node | null)) release();
    }

    const resizeObserver = new ResizeObserver(() => void build());
    resizeObserver.observe(screen);
    images.forEach((image) => resizeObserver.observe(image));

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        sync();
      },
      { threshold: VISIBILITY_THRESHOLD },
    );
    intersectionObserver.observe(screen);

    const scrollLockObserver = new MutationObserver(sync);
    scrollLockObserver.observe(document.body, {
      attributeFilter: ["data-scroll-locked"],
    });

    if (playsOnHover) {
      hoverTarget.addEventListener("pointerenter", engage);
      hoverTarget.addEventListener("pointerleave", release);
      hoverTarget.addEventListener("focusin", handleFocusIn);
      hoverTarget.addEventListener("focusout", handleFocusOut);
    }

    return () => {
      latestBuild += 1;
      syncRef.current = undefined;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      scrollLockObserver.disconnect();
      hoverTarget.removeEventListener("pointerenter", engage);
      hoverTarget.removeEventListener("pointerleave", release);
      hoverTarget.removeEventListener("focusin", handleFocusIn);
      hoverTarget.removeEventListener("focusout", handleFocusOut);
      stopPlayback();
    };
  }, [
    screenRef,
    scriptKey,
    prefersReducedMotion,
    canHover,
    registerPlayback,
    wantsAllPages,
  ]);

  return wantsAllPages;
}
