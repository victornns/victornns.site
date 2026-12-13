import type { DesktopDevice } from "@/content/projects";
import type { MailClientLabels } from "@/content/projects/mockupLabels";
import { BrowserFrame } from "@/features/portfolio/projects/components/devices/BrowserFrame";
import { LaptopFrame } from "@/features/portfolio/projects/components/devices/LaptopFrame";
import { MonitorFrame } from "@/features/portfolio/projects/components/devices/MonitorFrame";
import { PhoneFrame } from "@/features/portfolio/projects/components/devices/PhoneFrame";
import { TabletFrame } from "@/features/portfolio/projects/components/devices/TabletFrame";
import {
  DESKTOP_MAIL_PANE_SHARE,
  DesktopMailClient,
} from "@/features/portfolio/projects/components/mail/DesktopMailClient";
import { PhoneMailClient } from "@/features/portfolio/projects/components/mail/PhoneMailClient";
import {
  BLEED_CLASSNAME,
  getMockupLayout,
  SCREEN_SHARES,
  type DeviceLayout,
} from "@/features/portfolio/projects/components/mockupLayouts";
import { MockupScreen } from "@/features/portfolio/projects/components/MockupScreen";
import { scaleImageSizes } from "@/features/portfolio/projects/lib/imageSizes";
import type { DeviceMockup } from "@/features/portfolio/projects/lib/projectVisual";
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

// Lifts while the surrounding `group` (the project's card or slide, or the
// preview's own link) is hovered or its link has keyboard focus.
const MOCKUP_CLASSNAME = tw`relative transition-transform duration-1000 ease-out-expo group-hover:-translate-y-2 group-hover:scale-[1.02] group-has-[a:focus-visible]:-translate-y-2 group-has-[a:focus-visible]:scale-[1.02] motion-reduce:transition-none`;

/** Positions a device in its composition, as wide as its share of the mockup. */
function DeviceSlot({
  layout,
  children,
}: {
  layout: DeviceLayout;
  children: ReactNode;
}) {
  return (
    <div
      className={layout.className}
      style={{ width: `${layout.width * 100}%` }}
    >
      {children}
    </div>
  );
}

type ProjectMockupProps = {
  devices: DeviceMockup;
  title: string;
  mailLabels: MailClientLabels;
  /** `next/image` sizes of the space the mockup sits in. */
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * The project's screens on its devices, arranged by which of them are shown.
 * Each screenshot is sized for its own screen within the mockup. Decorative:
 * the project's title and link carry its meaning.
 */
export function ProjectMockup({
  devices,
  title,
  mailLabels,
  sizes,
  priority,
  className,
}: ProjectMockupProps) {
  const { desktop, tablet, phones, address, mail } = devices;
  const layout = getMockupLayout(devices);
  const screenSizes = (share: number) => scaleImageSizes(sizes, share);
  const desktopPaneShare = mail ? DESKTOP_MAIL_PANE_SHARE : 1;

  const inDesktopMail = (screen: ReactNode) =>
    mail ? (
      <DesktopMailClient mail={mail} labels={mailLabels}>
        {screen}
      </DesktopMailClient>
    ) : (
      screen
    );

  const inPhoneMail = (screen: ReactNode) =>
    mail ? (
      <PhoneMailClient mail={mail} labels={mailLabels}>
        {screen}
      </PhoneMailClient>
    ) : (
      screen
    );

  return (
    <div
      aria-hidden="true"
      className={joinClassNames(
        MOCKUP_CLASSNAME,
        className,
        layout.bleeds && BLEED_CLASSNAME,
      )}
    >
      {desktop && layout.bleeds && (
        <BrowserFrame address={address} fill className="h-full">
          {inDesktopMail(
            <MockupScreen
              {...desktop.screens[0]}
              device="desktop"
              title={title}
              sizes={screenSizes(layout.desktops[0].width * desktopPaneShare)}
              priority={priority}
            />,
          )}
        </BrowserFrame>
      )}

      {desktop &&
        !layout.bleeds &&
        desktop.screens.map((screen, index) => {
          const DesktopFrame = DESKTOP_FRAMES[desktop.frame];
          const slot = layout.desktops[index];

          return (
            <DeviceSlot key={index} layout={slot}>
              {/* Only the main desktop shows the address; the others would repeat it. */}
              <DesktopFrame address={index === 0 ? address : undefined}>
                {inDesktopMail(
                  <MockupScreen
                    {...screen}
                    device="desktop"
                    title={title}
                    sizes={screenSizes(
                      slot.width *
                        SCREEN_SHARES[desktop.frame] *
                        desktopPaneShare,
                    )}
                    priority={priority && index === 0}
                  />,
                )}
              </DesktopFrame>
            </DeviceSlot>
          );
        })}

      {tablet && layout.tablet && (
        <DeviceSlot layout={layout.tablet}>
          <TabletFrame address={address}>
            <MockupScreen
              {...tablet}
              device="tablet"
              title={title}
              sizes={screenSizes(layout.tablet.width * SCREEN_SHARES.tablet)}
              priority={priority}
            />
          </TabletFrame>
        </DeviceSlot>
      )}

      {phones?.map((screen, index) => {
        const slot = layout.phones[index];

        return (
          <DeviceSlot key={index} layout={slot}>
            <PhoneFrame address={address}>
              {inPhoneMail(
                <MockupScreen
                  {...screen}
                  device="phone"
                  title={title}
                  sizes={screenSizes(slot.width * SCREEN_SHARES.phone)}
                  priority={priority}
                />,
              )}
            </PhoneFrame>
          </DeviceSlot>
        );
      })}
    </div>
  );
}
