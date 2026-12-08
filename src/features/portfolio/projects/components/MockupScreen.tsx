import type { MockupDevice } from "@/content/projects";
import { ScreenPlaceholder } from "@/features/portfolio/projects/components/devices/ScreenPlaceholder";
import { AnimatedScreen } from "@/features/portfolio/projects/components/screenAnimation/AnimatedScreen";
import { ScreenVideo } from "@/features/portfolio/projects/components/screenAnimation/ScreenVideo";
import { ScreenImage } from "@/features/portfolio/projects/components/ScreenImage";
import type { DeviceScreen } from "@/features/portfolio/projects/lib/projectVisual";

type MockupScreenProps = DeviceScreen & {
  device: MockupDevice;
  /** Headlines the skeleton. */
  title: string;
  /** `next/image` sizes of the screen itself. */
  sizes: string;
  priority?: boolean;
};

/**
 * A device's screen: its first page, browsed or played when animated. A website
 * skeleton lies beneath it, showing without pages, while the first one
 * loads, and if it fails to.
 */
export function MockupScreen({
  device,
  pages,
  animation,
  title,
  sizes,
  priority,
}: MockupScreenProps) {
  const [firstPage] = pages;
  const skeleton = <ScreenPlaceholder title={title} device={device} />;

  if (!firstPage) return skeleton;

  if (animation && !firstPage.video) {
    return (
      <AnimatedScreen
        pages={pages}
        animation={animation}
        sizes={sizes}
        priority={priority}
        fallback={skeleton}
      />
    );
  }

  return (
    <>
      {skeleton}
      <ScreenImage
        src={firstPage.src}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-top"
      />
      {animation && firstPage.video && <ScreenVideo src={firstPage.video} />}
    </>
  );
}
