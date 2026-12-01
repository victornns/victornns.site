import { useSyncExternalStore } from "react";

/** Whether the media query matches; `serverValue` until hydrated. */
export function useMediaQuery(query: string, serverValue: boolean): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** Unknown until hydrated, so motion stays off until then. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)", true);
}

export function useCanHover(): boolean {
  return useMediaQuery("(hover: hover)", false);
}
