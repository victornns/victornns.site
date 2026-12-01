"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { MockupMotionLabels } from "@/content/projects/mockupLabels";
import { PauseIcon } from "@/features/portfolio/ui/icons/PauseIcon";
import { PlayIcon } from "@/features/portfolio/ui/icons/PlayIcon";
import { tw } from "@/lib/tailwind";

type ScreenMotion = {
  /** Whether the visitor paused the animated screens. */
  isPaused: boolean;
  /** Announces a screen that's animating; returns its sign-off. */
  registerPlayback: () => () => void;
};

const ScreenMotionContext = createContext<ScreenMotion>({
  isPaused: false,
  registerPlayback: () => () => {},
});

export function useScreenMotion(): ScreenMotion {
  return useContext(ScreenMotionContext);
}

// Above a card's stretched link, so it gets its own clicks; faint until
// pointed at or focused, so it doesn't compete with the mockup.
const BUTTON_CLASSNAME = tw`absolute bottom-3 left-3 z-20 flex size-8 items-center justify-center rounded-full bg-white/85 text-black opacity-60 shadow-sm ring-1 ring-black/10 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none`;

type ScreenMotionControlProps = {
  labels: MockupMotionLabels;
  children: ReactNode;
};

/**
 * Lets the visitor pause and resume the animated screens it wraps, since
 * they otherwise loop for as long as they're in view. Shown only while one
 * of them is actually animating, so never with reduced motion.
 */
export function ScreenMotionControl({
  labels,
  children,
}: ScreenMotionControlProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [playbackCount, setPlaybackCount] = useState(0);

  const registerPlayback = useCallback(() => {
    setPlaybackCount((count) => count + 1);
    return () => setPlaybackCount((count) => count - 1);
  }, []);

  const motion = useMemo(
    () => ({ isPaused, registerPlayback }),
    [isPaused, registerPlayback],
  );

  return (
    <ScreenMotionContext.Provider value={motion}>
      {children}

      {playbackCount > 0 && (
        <button
          type="button"
          aria-label={isPaused ? labels.play : labels.pause}
          onClick={() => setIsPaused((paused) => !paused)}
          className={BUTTON_CLASSNAME}
        >
          {isPaused ? (
            <PlayIcon className="h-3.5 w-3.5" />
          ) : (
            <PauseIcon className="h-3.5 w-3.5" />
          )}
        </button>
      )}
    </ScreenMotionContext.Provider>
  );
}
