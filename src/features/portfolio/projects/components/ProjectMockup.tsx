import Image from "next/image";

import type { DesktopDevice, MockupDevice } from "@/content/projects";
import { BrowserFrame } from "@/features/portfolio/projects/components/devices/BrowserFrame";
import { LaptopFrame } from "@/features/portfolio/projects/components/devices/LaptopFrame";
import { MonitorFrame } from "@/features/portfolio/projects/components/devices/MonitorFrame";
import { PhoneFrame } from "@/features/portfolio/projects/components/devices/PhoneFrame";
import { ScreenPlaceholder } from "@/features/portfolio/projects/components/devices/ScreenPlaceholder";
import { TabletFrame } from "@/features/portfolio/projects/components/devices/TabletFrame";
import { ScrollingScreenshot } from "@/features/portfolio/projects/components/scrolling/ScrollingScreenshot";
import type {
  DeviceMockup,
  DeviceScreen,
} from "@/features/portfolio/projects/lib/projectVisual";
import { joinClassNames, tw } from "@/lib/tailwind";

import type { ComponentType, ReactNode } from "react";

type DeviceFrameProps = {
  address?: string;
  className?: string;
  children: ReactNode;
};

const DESKTOP_FRAMES = {
  browser: BrowserFrame,
  laptop: LaptopFrame,
  monitor: MonitorFrame,
} satisfies Record<DesktopDevice, ComponentType<DeviceFrameProps>>;

const DEVICE_SLOTS: MockupDevice[] = ["desktop", "tablet", "phone"];

/** The shown devices, in `DEVICE_SLOTS` order, or a stack of several desktops. */
type Composition =
  | "desktop"
  | "desktops-2"
  | "desktops-3"
  | "tablet"
  | "phone"
  | "desktop+tablet"
  | "desktop+phone"
  | "tablet+phone"
  | "desktop+tablet+phone";

// Every composition has one main device, the largest, kept in flow so it sets
// the mockup's height. The others are smaller satellites around it, each with
// its own scale, inset, height and depth, partly tucked behind or in front of
// it. The main device's margins leave room for satellites to rise above and
// drop below it, and the open space is left on the side the satellites aren't.
const COMPOSITION_LAYOUTS: Record<
  Composition,
  Partial<Record<MockupDevice, string>>
> = {
  desktop: {},
  "desktops-2": {},
  "desktops-3": {},
  tablet: { tablet: tw`mx-auto w-1/2` },
  phone: { phone: tw`mx-auto w-[30%]` },
  "desktop+tablet": {
    desktop: tw`mb-[8%] ml-[1%] mt-[3%] w-[80%]`,
    tablet: tw`absolute bottom-0 right-0 z-10 w-[34%]`,
  },
  "desktop+phone": {
    desktop: tw`mb-[5%] ml-[16%] w-[84%]`,
    phone: tw`absolute bottom-0 left-[1%] z-10 w-[19%]`,
  },
  "tablet+phone": {
    tablet: tw`mb-[6%] ml-[7%] mt-[2%] w-[51%]`,
    phone: tw`absolute bottom-0 right-[24%] z-10 w-[25%]`,
  },
  "desktop+tablet+phone": {
    desktop: tw`mb-[4%] mt-[9%] w-[71%]`,
    tablet: tw`absolute right-0 top-0 w-[36%]`,
    phone: tw`absolute bottom-0 right-[24%] z-10 w-[17%]`,
  },
};

// Several desktops: the first, in flow and in front, is the largest. The
// others sit behind it on its right at unequal widths, insets and heights,
// one rising above it and one dropping below it, so no two edges line up.
const DESKTOP_STACK_LAYOUTS: Record<2 | 3, string[]> = {
  2: [
    tw`relative z-10 mb-[3%] ml-[1%] mt-[11%] w-[75%]`,
    tw`absolute right-0 top-0 w-[44%]`,
  ],
  3: [
    tw`relative z-10 mb-[5%] ml-[1%] mt-[9%] w-[70%]`,
    tw`absolute right-0 top-0 w-[44%]`,
    tw`absolute bottom-0 right-[10%] w-[38%]`,
  ],
};

// Tablets and phones take up a fraction of the mockup, so they need far fewer pixels.
const TABLET_SCREENSHOT_SIZES = "(min-width: 1024px) 20vw, 50vw";
const PHONE_SCREENSHOT_SIZES = "(min-width: 1024px) 15vw, 40vw";

// Lifts while the surrounding `group` (the project's card or slide, or the
// preview's own link) is hovered or its link has keyboard focus.
const MOCKUP_CLASSNAME = tw`relative transition-transform duration-1000 ease-out-expo group-hover:-translate-y-2 group-hover:scale-[1.02] group-has-[a:focus-visible]:-translate-y-2 group-has-[a:focus-visible]:scale-[1.02] motion-reduce:transition-none`;

// A browser on its own fills most of the stage, centred and cropped by the
// stage's bottom edge, so the page reads as continuing past it. Its base width
// replaces the consumer's, which is sized for whole, vertically centred devices.
const BLEED_CLASSNAME = tw`absolute inset-x-0 -bottom-[6%] top-[24%] mx-auto w-[84%]`;

function getComposition(devices: DeviceMockup): Composition {
  const desktopCount = devices.desktop?.screens.length ?? 0;
  if (desktopCount > 1) return `desktops-${desktopCount}` as Composition;

  return DEVICE_SLOTS.filter((slot) => devices[slot]).join("+") as Composition;
}

type ScreenProps = DeviceScreen & {
  slot: MockupDevice;
  /** Headlines the skeleton shown without a screenshot. */
  title: string;
  sizes: string;
  priority?: boolean;
};

/** A device's screenshot, or a website skeleton headlined by the project title in its place. */
function Screen({
  slot,
  screenshot,
  scroll,
  title,
  sizes,
  priority,
}: ScreenProps) {
  if (screenshot && scroll) {
    return (
      <ScrollingScreenshot
        src={screenshot}
        sizes={sizes}
        priority={priority}
        animation={scroll}
      />
    );
  }

  if (screenshot) {
    return (
      <Image
        src={screenshot}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-top"
      />
    );
  }

  return <ScreenPlaceholder title={title} device={slot} />;
}

type ProjectMockupProps = {
  devices: DeviceMockup;
  title: string;
  /** `next/image` sizes of the space the mockup sits in. */
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * The project's screens on its devices, arranged by which of them are shown.
 * Decorative: the project's title and link carry its meaning.
 */
export function ProjectMockup({
  devices,
  title,
  sizes,
  priority,
  className,
}: ProjectMockupProps) {
  const { desktop, tablet, phone, address } = devices;
  const composition = getComposition(devices);
  const layout = COMPOSITION_LAYOUTS[composition];
  const DesktopFrame = desktop && DESKTOP_FRAMES[desktop.frame];
  const bleedsOffStage =
    composition === "desktop" && desktop?.frame === "browser";
  const stackLayout =
    desktop && DESKTOP_STACK_LAYOUTS[desktop.screens.length as 2 | 3];

  const renderDesktopScreen = (screen: DeviceScreen, index: number) => (
    <Screen
      slot="desktop"
      title={title}
      screenshot={screen.screenshot}
      scroll={screen.scroll}
      sizes={sizes}
      priority={priority && index === 0}
    />
  );

  return (
    <div
      aria-hidden="true"
      className={joinClassNames(
        MOCKUP_CLASSNAME,
        className,
        bleedsOffStage && BLEED_CLASSNAME,
      )}
    >
      {bleedsOffStage ? (
        <BrowserFrame address={address} fill className="h-full">
          {renderDesktopScreen(desktop.screens[0], 0)}
        </BrowserFrame>
      ) : (
        DesktopFrame &&
        desktop.screens.map((screen, index) => (
          <DesktopFrame
            key={index}
            address={index === 0 ? address : undefined}
            className={stackLayout?.[index] ?? layout.desktop}
          >
            {renderDesktopScreen(screen, index)}
          </DesktopFrame>
        ))
      )}

      {tablet && (
        <TabletFrame address={address} className={layout.tablet}>
          <Screen
            slot="tablet"
            title={title}
            screenshot={tablet.screenshot}
            scroll={tablet.scroll}
            sizes={TABLET_SCREENSHOT_SIZES}
            priority={priority}
          />
        </TabletFrame>
      )}

      {phone && (
        <PhoneFrame address={address} className={layout.phone}>
          <Screen
            slot="phone"
            title={title}
            screenshot={phone.screenshot}
            scroll={phone.scroll}
            sizes={PHONE_SCREENSHOT_SIZES}
            priority={priority}
          />
        </PhoneFrame>
      )}
    </div>
  );
}
