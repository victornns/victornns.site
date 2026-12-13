import type {
  DesktopDevice,
  DesktopScreenshots,
  MailClientOptions,
  MockupDevice,
  PhoneScreenshots,
  Project,
  ProjectMockupOptions,
  ScreenPage,
  Screenshot,
} from "@/content/projects";
import { getPrimaryProjectUrl } from "@/features/portfolio/projects/lib/projectLinks";
import {
  getScreenPages,
  resolveScreenAnimation,
  type ScreenAnimationConfig,
} from "@/features/portfolio/projects/lib/screenAnimation/config";
import { sanitizeUrlForDisplay } from "@/lib/format";

/** A device's screen: its pages, or a placeholder when it has none. */
export type DeviceScreen = {
  /** Navigated in order; the first is shown while still. */
  pages: ScreenPage[];
  /** Only set alongside pages. */
  animation?: ScreenAnimationConfig;
};

/** The devices shown, at least one; absent ones are left out of the mockup. */
export type DeviceMockup = {
  /** One screen per desktop, at least one; several are grouped around the first, the main one. */
  desktop?: { frame: DesktopDevice; screens: DeviceScreen[] };
  tablet?: DeviceScreen;
  /** One screen per phone, at least one. */
  phones?: DeviceScreen[];
  /** Shown in the devices' browser bars. */
  address?: string;
  /** Wraps the desktop and phone screens in a mail client. */
  mail?: MailClientOptions;
};

export type ProjectVisual =
  { kind: "cover"; src: string } | { kind: "devices"; devices: DeviceMockup };

const DEFAULT_DESKTOP_DEVICE: DesktopDevice = "browser";

function isDeviceShown(
  option: ProjectMockupOptions["desktop" | "tablet" | "phone"],
  screenshot: Screenshot | undefined,
): boolean {
  return option === undefined ? Boolean(screenshot) : option !== false;
}

function toScreenshotList(
  screenshots: DesktopScreenshots | PhoneScreenshots | undefined,
): Screenshot[] {
  if (!screenshots) return [];
  if (!Array.isArray(screenshots)) return [screenshots];

  const list: (Screenshot | undefined)[] = screenshots;
  return list.filter((screenshot) => screenshot !== undefined);
}

function getDesktopFrame(option: ProjectMockupOptions["desktop"]) {
  return typeof option === "string" ? option : DEFAULT_DESKTOP_DEVICE;
}

function getAddress(project: Project): string | undefined {
  if (project.mockup?.showAddress === false) return undefined;

  const url = getPrimaryProjectUrl(project);
  return url ? sanitizeUrlForDisplay(url) : undefined;
}

function getScreen(
  project: Project,
  device: MockupDevice,
  screenshot: Screenshot | undefined,
): DeviceScreen {
  if (!screenshot) return { pages: [] };

  return {
    pages: getScreenPages(screenshot),
    animation: resolveScreenAnimation(project.mockup?.animation, device),
  };
}

function resolveDevices(project: Project): DeviceMockup {
  const { mockup = {}, images = {} } = project;
  const desktopScreenshots = toScreenshotList(images.desktop);
  const phoneScreenshots = toScreenshotList(images.mobile);
  const hasSeveralDesktops = desktopScreenshots.length > 1;
  const showsTablet =
    !hasSeveralDesktops && isDeviceShown(mockup.tablet, images.tablet);
  const showsPhone =
    (!hasSeveralDesktops || phoneScreenshots.length > 1) &&
    isDeviceShown(mockup.phone, phoneScreenshots[0]);
  const showsDesktop =
    isDeviceShown(mockup.desktop, desktopScreenshots[0]) ||
    (!showsTablet && !showsPhone);

  return {
    desktop: showsDesktop
      ? {
          frame: getDesktopFrame(mockup.desktop),
          screens: (desktopScreenshots.length
            ? desktopScreenshots
            : [undefined]
          ).map((screenshot) => getScreen(project, "desktop", screenshot)),
        }
      : undefined,
    tablet: showsTablet
      ? getScreen(project, "tablet", images.tablet)
      : undefined,
    phones: showsPhone
      ? (phoneScreenshots.length ? phoneScreenshots : [undefined]).map(
          (screenshot) => getScreen(project, "phone", screenshot),
        )
      : undefined,
    address: getAddress(project),
    mail: mockup.mail,
  };
}

/** The project's main visual: its frameless cover, or its screens on devices. */
export function resolveProjectVisual(project: Project): ProjectVisual {
  const cover = project.images?.cover;

  if (cover && project.mockup?.cover !== false) {
    return { kind: "cover", src: cover };
  }

  return { kind: "devices", devices: resolveDevices(project) };
}

/** Whether any of the visual's screens is set to animate. */
export function hasAnimatedScreen(visual: ProjectVisual): boolean {
  if (visual.kind === "cover") return false;

  const { desktop, tablet, phones = [] } = visual.devices;
  const screens = [...(desktop?.screens ?? []), tablet, ...phones];
  return screens.some((screen) => screen?.animation && screen.pages.length);
}
