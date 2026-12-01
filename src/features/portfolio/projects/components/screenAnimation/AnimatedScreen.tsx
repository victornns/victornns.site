"use client";

import Image from "next/image";
import { useRef } from "react";

import type { ScreenPage } from "@/content/projects";
import { ScreenPointer } from "@/features/portfolio/projects/components/screenAnimation/ScreenPointer";
import {
  SCREEN_PAGE_IMAGE_PROPS,
  screenTrackProps,
  useScreenAnimation,
} from "@/features/portfolio/projects/components/screenAnimation/useScreenAnimation";
import type { ScreenAnimationConfig } from "@/features/portfolio/projects/lib/screenAnimation/config";
import { SCREEN_TRACKS } from "@/features/portfolio/projects/lib/screenAnimation/timeline";
import { joinClassNames, tw } from "@/lib/tailwind";

// Full width at its own aspect ratio, so a full-page screenshot runs past the
// screen; one shorter than the screen still covers it, as a static one does.
const IMAGE_CLASSNAME = tw`absolute left-0 top-0 h-auto min-h-full w-full object-cover object-top`;

type AnimatedScreenProps = {
  pages: ScreenPage[];
  animation: ScreenAnimationConfig;
  sizes: string;
  priority?: boolean;
};

/**
 * A screen browsed on its own: its pages stacked, the first showing until
 * the timeline scrolls, points and navigates through them.
 */
export function AnimatedScreen({
  pages,
  animation,
  sizes,
  priority,
}: AnimatedScreenProps) {
  const screenRef = useRef<HTMLDivElement>(null);

  useScreenAnimation(screenRef, pages, animation);

  return (
    <div ref={screenRef} className="absolute inset-0 overflow-hidden">
      {pages.map((page, index) => (
        <div
          key={`${index}-${page.src}`}
          {...screenTrackProps(SCREEN_TRACKS.page(index))}
          className={joinClassNames(
            "absolute inset-0 bg-white",
            index > 0 && "opacity-0",
          )}
        >
          {/* Zero intrinsic size: the rendered size comes from CSS, once the
              image's own aspect ratio is known. */}
          <Image
            {...screenTrackProps(SCREEN_TRACKS.scroll(index))}
            {...SCREEN_PAGE_IMAGE_PROPS}
            src={page.src}
            alt=""
            width={0}
            height={0}
            sizes={sizes}
            priority={priority && index === 0}
            className={IMAGE_CLASSNAME}
          />
        </div>
      ))}

      {animation.pointer !== "none" && (
        <ScreenPointer kind={animation.pointer} />
      )}
    </div>
  );
}
