"use client";

import { useRef, type ReactNode } from "react";

import type { ScreenPage } from "@/content/projects";
import {
  SCREEN_PAGE_IMAGE_PROPS,
  screenTrackProps,
} from "@/features/portfolio/projects/components/screenAnimation/screenDom";
import { ScreenPointer } from "@/features/portfolio/projects/components/screenAnimation/ScreenPointer";
import { usePrefersReducedMotion } from "@/features/portfolio/projects/components/screenAnimation/useMediaQuery";
import { useScreenAnimation } from "@/features/portfolio/projects/components/screenAnimation/useScreenAnimation";
import { ScreenImage } from "@/features/portfolio/projects/components/ScreenImage";
import type { ScreenAnimationConfig } from "@/features/portfolio/projects/lib/screenAnimation/config";
import { SCREEN_TRACKS } from "@/features/portfolio/projects/lib/screenAnimation/timeline";
import { joinClassNames, tw } from "@/lib/tailwind";

// Full width at its own aspect ratio, so a full-page screenshot runs past the
// screen; one shorter than the screen still covers it, as a static one does.
const IMAGE_CLASSNAME = tw`absolute left-0 top-0 h-auto min-h-full w-full object-cover object-top`;

type AnimatedScreenProps = {
  pages: ScreenPage[];
  animation: ScreenAnimationConfig;
  /** `next/image` sizes of the screen. */
  sizes: string;
  priority?: boolean;
  /** Shown beneath the first page while it loads, or if it fails to. */
  fallback: ReactNode;
};

/**
 * A screen browsed on its own: its pages stacked, the first showing until
 * the timeline scrolls, points and navigates through them. The other pages
 * only render once the screen first plays, and the pointer once motion is
 * known to be allowed, so neither is downloaded or drawn before it's needed.
 */
export function AnimatedScreen({
  pages,
  animation,
  sizes,
  priority,
  fallback,
}: AnimatedScreenProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const canAnimate = !usePrefersReducedMotion();
  const wantsAllPages = useScreenAnimation(screenRef, pages, animation);
  const shownPages = canAnimate && wantsAllPages ? pages : pages.slice(0, 1);

  return (
    <div ref={screenRef} className="absolute inset-0 overflow-hidden">
      {shownPages.map((page, index) => (
        <div
          key={`${index}-${page.src}`}
          {...screenTrackProps(SCREEN_TRACKS.page(index))}
          className={joinClassNames(
            "absolute inset-0 bg-white",
            index > 0 && "opacity-0",
          )}
        >
          {index === 0 && fallback}
          {/* Zero intrinsic size: the rendered size comes from CSS, once the
              image's own aspect ratio is known. */}
          <ScreenImage
            {...screenTrackProps(SCREEN_TRACKS.scroll(index))}
            {...SCREEN_PAGE_IMAGE_PROPS}
            src={page.src}
            width={0}
            height={0}
            sizes={sizes}
            priority={priority && index === 0}
            className={IMAGE_CLASSNAME}
          />
        </div>
      ))}

      {canAnimate && animation.pointer !== "none" && (
        <ScreenPointer kind={animation.pointer} />
      )}
    </div>
  );
}
