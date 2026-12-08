import type { DesktopDevice, MockupDevice } from "@/content/projects";
import type { DeviceMockup } from "@/features/portfolio/projects/lib/projectVisual";
import { tw } from "@/lib/tailwind";

/** Where a device sits in its composition: its share of the mockup's width, and its placement. */
export type DeviceLayout = {
  width: number;
  className?: string;
};

export type MockupLayout = {
  /** One per desktop screen, in the same order. */
  desktops: DeviceLayout[];
  tablet?: DeviceLayout;
  /** One per phone screen, in the same order. */
  phones: DeviceLayout[];
  /** A browser on its own, filling most of the stage and cropped by its bottom edge. */
  bleeds: boolean;
};

/** The shown devices, in this order, joined by `+`. */
type DeviceComposition =
  | "desktop"
  | "tablet"
  | "phone"
  | "desktop+tablet"
  | "desktop+phone"
  | "tablet+phone"
  | "desktop+tablet+phone";

const FULL_WIDTH: DeviceLayout = { width: 1 };

// Every composition has one main device, the largest, kept in flow so it sets
// the mockup's height. The others are smaller satellites around it, each with
// its own scale, inset, height and depth, partly tucked behind or in front of
// it. The main device's margins leave room for satellites to rise above and
// drop below it, and the open space is left on the side the satellites aren't.
const COMPOSITION_LAYOUTS: Record<
  DeviceComposition,
  Partial<Record<MockupDevice, DeviceLayout>>
> = {
  desktop: { desktop: FULL_WIDTH },
  tablet: { tablet: { width: 0.5, className: tw`mx-auto` } },
  phone: { phone: { width: 0.3, className: tw`mx-auto` } },
  "desktop+tablet": {
    desktop: { width: 0.8, className: tw`mb-[8%] ml-[1%] mt-[3%]` },
    tablet: { width: 0.34, className: tw`absolute bottom-0 right-0 z-10` },
  },
  "desktop+phone": {
    desktop: { width: 0.84, className: tw`mb-[5%] ml-[16%]` },
    phone: { width: 0.19, className: tw`absolute bottom-0 left-[1%] z-10` },
  },
  "tablet+phone": {
    tablet: { width: 0.51, className: tw`mb-[6%] ml-[7%] mt-[2%]` },
    phone: { width: 0.25, className: tw`absolute bottom-0 right-[24%] z-10` },
  },
  "desktop+tablet+phone": {
    desktop: { width: 0.71, className: tw`mb-[4%] mt-[9%]` },
    tablet: { width: 0.36, className: tw`absolute right-0 top-0` },
    phone: { width: 0.17, className: tw`absolute bottom-0 right-[24%] z-10` },
  },
};

// Several desktops: the first, in flow and in front, is the largest. The
// others sit behind it on its right at unequal widths, insets and heights,
// one rising above it and one dropping below it, so no two edges line up.
const DESKTOP_STACK_LAYOUTS: Record<2 | 3, DeviceLayout[]> = {
  2: [
    { width: 0.75, className: tw`relative z-10 mb-[3%] ml-[1%] mt-[11%]` },
    { width: 0.44, className: tw`absolute right-0 top-0` },
  ],
  3: [
    { width: 0.7, className: tw`relative z-10 mb-[5%] ml-[1%] mt-[9%]` },
    { width: 0.44, className: tw`absolute right-0 top-0` },
    { width: 0.38, className: tw`absolute bottom-0 right-[10%]` },
  ],
};

// A pair of phones stands in front of the desktops, one at each bottom corner
// and at unequal sizes, leaving the desktops behind in view.
const PHONE_PAIR_LAYOUTS: DeviceLayout[] = [
  { width: 0.17, className: tw`absolute -bottom-[4%] left-0 z-20` },
  { width: 0.15, className: tw`absolute bottom-[3%] right-0 z-20` },
];

// The browser's base width replaces the consumer's, which is sized for whole,
// vertically centred devices.
export const BLEED_CLASSNAME = tw`absolute inset-x-0 -bottom-[6%] top-[24%] mx-auto w-[84%]`;
const BLEED_WIDTH = 0.84;

/** Share of each frame's width taken by its screen, so screenshots are sized for the screen, not the frame. */
export const SCREEN_SHARES: Record<DesktopDevice | "tablet" | "phone", number> =
  {
    browser: 1,
    laptop: 0.82,
    monitor: 0.95,
    tablet: 0.94,
    phone: 0.93,
  };

function getComposition(devices: DeviceMockup): DeviceComposition {
  const { desktop, tablet, phones } = devices;

  return [desktop && "desktop", tablet && "tablet", phones && "phone"]
    .filter(Boolean)
    .join("+") as DeviceComposition;
}

function getPhoneLayouts(
  count: number,
  single: DeviceLayout | undefined,
): DeviceLayout[] {
  if (count > 1) return PHONE_PAIR_LAYOUTS;
  return single ? [single] : [];
}

/** Where each of the mockup's devices goes, by which of them are shown. */
export function getMockupLayout(devices: DeviceMockup): MockupLayout {
  const desktopCount = devices.desktop?.screens.length ?? 0;

  const phoneCount = devices.phones?.length ?? 0;

  if (desktopCount > 1) {
    return {
      desktops: DESKTOP_STACK_LAYOUTS[desktopCount as 2 | 3],
      phones: getPhoneLayouts(phoneCount, undefined),
      bleeds: false,
    };
  }

  const composition = getComposition(devices);
  const layout = COMPOSITION_LAYOUTS[composition];
  const bleeds =
    composition === "desktop" && devices.desktop?.frame === "browser";

  return {
    desktops: layout.desktop
      ? [bleeds ? { width: BLEED_WIDTH } : layout.desktop]
      : [],
    tablet: layout.tablet,
    phones: getPhoneLayouts(phoneCount, layout.phone),
    bleeds,
  };
}
