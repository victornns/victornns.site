import type { ScreenMetrics } from "@/features/portfolio/projects/lib/screenAnimation/script";

/** Overflow below this share of the screen's height isn't worth scrolling. */
const MIN_SCROLL_RATIO = 0.15;

/**
 * Waits until every page has loaded and decoded, so none flashes in or
 * stalls a frame when it's first revealed; `false` if any fails.
 */
export async function loadPages(images: HTMLImageElement[]): Promise<boolean> {
  const results = await Promise.allSettled(
    images.map((image) => image.decode()),
  );
  return results.every((result) => result.status === "fulfilled");
}

/** The screen's and its pages' rendered sizes, or `undefined` while the screen has none. */
export function measureScreen(
  screen: HTMLElement,
  images: HTMLImageElement[],
): ScreenMetrics | undefined {
  const { clientWidth: width, clientHeight: height } = screen;
  if (!width || !height) return undefined;

  return {
    width,
    height,
    pages: images.map(({ offsetHeight }) => {
      const overflow = offsetHeight - height;
      return {
        height: offsetHeight,
        distance: overflow < height * MIN_SCROLL_RATIO ? 0 : overflow,
      };
    }),
  };
}

/** A single page with nothing to scroll has nothing to show either. */
export function isStill({ pages }: ScreenMetrics): boolean {
  return pages.length === 1 && pages[0].distance === 0;
}
