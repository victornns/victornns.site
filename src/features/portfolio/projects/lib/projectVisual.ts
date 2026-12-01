import type {
  DesktopDevice,
  DesktopScreenshots,
  MockupDevice,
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
  phone?: DeviceScreen;
  /** Shown in the devices' browser bars. */
  address?: string;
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

function getDesktopScreenshots(
  desktop: DesktopScreenshots | undefined,
): Screenshot[] {
  if (!desktop) return [];
  if (!Array.isArray(desktop)) return [desktop];
  return desktop.filter((screenshot) => screenshot !== undefined);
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
  const desktopScreenshots = getDesktopScreenshots(images.desktop);
  const hasSeveralDesktops = desktopScreenshots.length > 1;
  const showsTablet =
    !hasSeveralDesktops && isDeviceShown(mockup.tablet, images.tablet);
  const showsPhone =
    !hasSeveralDesktops && isDeviceShown(mockup.phone, images.mobile);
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
    phone: showsPhone ? getScreen(project, "phone", images.mobile) : undefined,
    address: getAddress(project),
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

  const { desktop, tablet, phone } = visual.devices;
  const screens = [...(desktop?.screens ?? []), tablet, phone];
  return screens.some((screen) => screen?.animation && screen.pages.length);
}
