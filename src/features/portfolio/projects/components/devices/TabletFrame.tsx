import { BrowserBar } from "@/features/portfolio/projects/components/devices/BrowserBar";
import { joinClassNames, tw } from "@/lib/tailwind";

import type { ReactNode } from "react";

const BODY_CLASSNAME = tw`rounded-[7cqw] bg-neutral-950 p-[3cqw] shadow-xl ring-1 ring-neutral-700`;

const SCREEN_CLASSNAME = tw`relative flex aspect-[3/4] flex-col overflow-hidden rounded-[4cqw] bg-white`;

type TabletFrameProps = {
  /** Shown in a browser bar across the top of the screen. */
  address?: string;
  className?: string;
  children: ReactNode;
};

/** A tablet in portrait orientation. */
export function TabletFrame({
  address,
  className,
  children,
}: TabletFrameProps) {
  return (
    <div className={joinClassNames("[container-type:inline-size]", className)}>
      <div className={BODY_CLASSNAME}>
        <div className={SCREEN_CLASSNAME}>
          {address && <BrowserBar address={address} variant="tablet" />}
          <div className="relative flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
