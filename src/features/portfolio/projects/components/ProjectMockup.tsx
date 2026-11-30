import Image from "next/image";

import type { DesktopDevice } from "@/content/projects";
import { BrowserFrame } from "@/features/portfolio/projects/components/devices/BrowserFrame";
import { LaptopFrame } from "@/features/portfolio/projects/components/devices/LaptopFrame";
import { MonitorFrame } from "@/features/portfolio/projects/components/devices/MonitorFrame";
import { PhoneFrame } from "@/features/portfolio/projects/components/devices/PhoneFrame";
import { ScreenPlaceholder } from "@/features/portfolio/projects/components/devices/ScreenPlaceholder";
import { TabletFrame } from "@/features/portfolio/projects/components/devices/TabletFrame";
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

type DeviceSlot = "desktop" | "tablet" | "phone";

const DEVICE_SLOTS: DeviceSlot[] = ["desktop", "tablet", "phone"];

/** The shown devices, in `DEVICE_SLOTS` order. */
type Composition =
  | "desktop"
  | "tablet"
  | "phone"
  | "desktop+tablet"
  | "desktop+phone"
  | "tablet+phone"
  | "desktop+tablet+phone";

// Each composition keeps its largest device in flow, setting the mockup's
// height, and overlaps the others off-centre at staggered heights. The
// in-flow device's bottom margin leaves room for those that drop below it.
const COMPOSITION_LAYOUTS: Record<
  Composition,
  Partial<Record<DeviceSlot, string>>
> = {
  desktop: {},
  tablet: { tablet: tw`mx-auto w-1/2` },
  phone: { phone: tw`mx-auto w-[30%]` },
  "desktop+tablet": {
    desktop: tw`mb-[7%] ml-[2%] w-[80%]`,
    tablet: tw`absolute bottom-0 right-0 w-[29%]`,
  },
  "desktop+phone": {
    desktop: tw`mb-[6%] ml-[3%] w-[84%]`,
    phone: tw`absolute bottom-0 right-[2%] w-[19%]`,
  },
  "tablet+phone": {
    tablet: tw`mb-[4%] ml-[16%] w-1/2`,
    phone: tw`absolute bottom-[12%] right-[14%] w-[24%]`,
  },
  "desktop+tablet+phone": {
    desktop: tw`mb-[8%] ml-[9%] w-[78%]`,
    tablet: tw`absolute bottom-0 right-0 w-[27%]`,
    phone: tw`absolute bottom-[9%] left-[2%] w-[13%]`,
  },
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
  return DEVICE_SLOTS.filter((slot) => devices[slot]).join("+") as Composition;
}

type ScreenProps = DeviceScreen & {
  slot: DeviceSlot;
  /** Headlines the skeleton shown without a screenshot. */
  title: string;
  sizes: string;
  priority?: boolean;
};

/** A device's screenshot, or a website skeleton headlined by the project title in its place. */
function Screen({ slot, screenshot, title, sizes, priority }: ScreenProps) {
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

  const desktopScreen = desktop && (
    <Screen
      slot="desktop"
      title={title}
      screenshot={desktop.screenshot}
      sizes={sizes}
      priority={priority}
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
          {desktopScreen}
        </BrowserFrame>
      ) : (
        DesktopFrame && (
          <DesktopFrame address={address} className={layout.desktop}>
            {desktopScreen}
          </DesktopFrame>
        )
      )}

      {tablet && (
        <TabletFrame address={address} className={layout.tablet}>
          <Screen
            slot="tablet"
            title={title}
            screenshot={tablet.screenshot}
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
            sizes={PHONE_SCREENSHOT_SIZES}
            priority={priority}
          />
        </PhoneFrame>
      )}
    </div>
  );
}
