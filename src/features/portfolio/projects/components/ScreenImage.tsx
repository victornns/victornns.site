"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

import { joinClassNames } from "@/lib/tailwind";

/**
 * A decorative screenshot that hides itself if it fails to load, uncovering
 * the skeleton beneath instead of the browser's broken-image icon.
 */
export function ScreenImage({ className, ...props }: Omit<ImageProps, "alt">) {
  const [hasFailed, setHasFailed] = useState(false);

  return (
    <Image
      {...props}
      alt=""
      onError={() => setHasFailed(true)}
      className={joinClassNames(className, hasFailed && "invisible")}
    />
  );
}
