import type {
  DesktopDevice,
  Project,
  ProjectMockupOptions,
} from "@/content/projects";
import { getPrimaryProjectUrl } from "@/features/portfolio/projects/lib/projectLinks";
import { sanitizeUrlForDisplay } from "@/lib/format";

/** A device's screen: its screenshot, or a placeholder when it has none. */
export type DeviceScreen = {
  screenshot?: string;
};

/** The devices shown, at least one; absent ones are left out of the mockup. */
export type DeviceMockup = {
  desktop?: DeviceScreen & { frame: DesktopDevice };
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
  screenshot: string | undefined,
): boolean {
  return option === undefined ? Boolean(screenshot) : option !== false;
}

function getDesktopFrame(option: ProjectMockupOptions["desktop"]) {
  return typeof option === "string" ? option : DEFAULT_DESKTOP_DEVICE;
}

function getAddress(project: Project): string | undefined {
  if (project.mockup?.showAddress === false) return undefined;

  const url = getPrimaryProjectUrl(project);
  return url ? sanitizeUrlForDisplay(url) : undefined;
}

function resolveDevices(project: Project): DeviceMockup {
  const { mockup = {}, images = {} } = project;
  const showsTablet = isDeviceShown(mockup.tablet, images.tablet);
  const showsPhone = isDeviceShown(mockup.phone, images.mobile);
  const showsDesktop =
    isDeviceShown(mockup.desktop, images.desktop) ||
    (!showsTablet && !showsPhone);

  return {
    desktop: showsDesktop
      ? { frame: getDesktopFrame(mockup.desktop), screenshot: images.desktop }
      : undefined,
    tablet: showsTablet ? { screenshot: images.tablet } : undefined,
    phone: showsPhone ? { screenshot: images.mobile } : undefined,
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
