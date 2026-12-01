import { joinClassNames } from "@/lib/tailwind";

import type { ComponentPropsWithoutRef } from "react";

export function PauseIcon({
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
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}
