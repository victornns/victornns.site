import { BrowserBar } from "@/features/portfolio/projects/components/devices/BrowserBar";
import { joinClassNames, tw } from "@/lib/tailwind";

import type { ReactNode } from "react";

const WINDOW_CLASSNAME = tw`overflow-hidden rounded-[1.6cqw] bg-white shadow-[1.4cqw_1.4cqw_0_rgba(0,0,0,0.06)] ring-[0.18cqw] ring-neutral-300`;

type BrowserFrameProps = {
  /** Shown in the address bar. */
  address?: string;
  /** Stretches the window to the frame's height instead of a 16:10 screen. */
  fill?: boolean;
  className?: string;
  children: ReactNode;
};

export function BrowserFrame({
  address,
  fill = false,
  className,
  children,
}: BrowserFrameProps) {
  return (
    <div className={joinClassNames("[container-type:inline-size]", className)}>
      <div
        className={joinClassNames(
          WINDOW_CLASSNAME,
          fill && "flex h-full flex-col",
        )}
      >
        <BrowserBar address={address} />
        <div className={fill ? "relative flex-1" : "relative aspect-[16/10]"}>
          {children}
        </div>
      </div>
    </div>
  );
}
