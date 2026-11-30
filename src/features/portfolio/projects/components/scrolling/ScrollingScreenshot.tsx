"use client";

import Image from "next/image";
import { useRef } from "react";

import { useScrollAnimation } from "@/features/portfolio/projects/components/scrolling/useScrollAnimation";
import type { ScrollAnimationConfig } from "@/features/portfolio/projects/lib/scrollAnimation";
import { tw } from "@/lib/tailwind";

// Full width at its own aspect ratio, so a full-page screenshot runs past the
// screen; one shorter than the screen still covers it, as a static one does.
const IMAGE_CLASSNAME = tw`absolute left-0 top-0 h-auto min-h-full w-full object-cover object-top`;

type ScrollingScreenshotProps = {
  src: string;
  sizes: string;
  priority?: boolean;
  animation: ScrollAnimationConfig;
};

/** A screenshot filling its screen that scrolls through the page it shows. */
export function ScrollingScreenshot({
  src,
  sizes,
  priority,
  animation,
}: ScrollingScreenshotProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useScrollAnimation(viewportRef, imageRef, animation);

  return (
    <div ref={viewportRef} className="absolute inset-0 overflow-hidden">
      {/* Zero intrinsic size: the rendered size comes from CSS, once the
          image's own aspect ratio is known. */}
      <Image
        ref={imageRef}
        src={src}
        alt=""
        width={0}
        height={0}
        sizes={sizes}
        priority={priority}
        className={IMAGE_CLASSNAME}
      />
    </div>
  );
}
