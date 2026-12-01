import { joinClassNames } from "@/lib/tailwind";

import type { ComponentPropsWithoutRef } from "react";

export function PlayIcon({
  className,
  fill = "currentColor",
  ...svgProps
}: ComponentPropsWithoutRef<"svg">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={joinClassNames("h-4 w-4 shrink-0", className)}
      fill={fill}
      {...svgProps}
    >
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
