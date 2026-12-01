// The contract between an animated screen's markup and the code driving it:
// elements are found by these attributes rather than by refs, since a
// timeline's tracks vary with the screen's pages and pointer.

const TRACK_ATTRIBUTE = "data-screen-track";
const PAGE_IMAGE_ATTRIBUTE = "data-screen-page";

/** Marks an element as the one a timeline track animates. */
export function screenTrackProps(id: string) {
  return { [TRACK_ATTRIBUTE]: id };
}

/** Marks an image as one of the screen's pages, measured for scrolling. */
export const SCREEN_PAGE_IMAGE_PROPS = { [PAGE_IMAGE_ATTRIBUTE]: "" };

export function getTrackElement(screen: Element, id: string): Element | null {
  return screen.querySelector(`[${TRACK_ATTRIBUTE}="${id}"]`);
}

export function getPageImages(screen: Element): HTMLImageElement[] {
  return [
    ...screen.querySelectorAll<HTMLImageElement>(
      `img[${PAGE_IMAGE_ATTRIBUTE}]`,
    ),
  ];
}
