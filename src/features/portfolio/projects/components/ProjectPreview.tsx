import Image from "next/image";

import type { Project } from "@/content/projects";
import {
  mailClientLabels,
  mockupMotionLabels,
} from "@/content/projects/mockupLabels";
import { ProjectMockup } from "@/features/portfolio/projects/components/ProjectMockup";
import { ScreenMotionControl } from "@/features/portfolio/projects/components/screenAnimation/ScreenMotionControl";
import { getPrimaryProjectUrl } from "@/features/portfolio/projects/lib/projectLinks";
import {
  hasAnimatedScreen,
  resolveProjectVisual,
} from "@/features/portfolio/projects/lib/projectVisual";
import type { Locale } from "@/i18n/config";
import { tw } from "@/lib/tailwind";

import type { ReactNode } from "react";

// Zooms in slightly while the surrounding `group` is hovered or its link has keyboard focus.
const COVER_CLASSNAME = tw`object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-[1.03] group-has-[a:focus-visible]:scale-[1.03] motion-reduce:transition-none`;

const LINK_CLASSNAME = tw`group absolute inset-0 flex items-center justify-center`;

type ProjectPreviewProps = {
  locale: Locale;
  project: Project;
  /** `next/image` sizes of the stage the preview fills. */
  sizes: string;
  /** Width and placement of the device mockup, when it's shown instead of the cover. */
  mockupClassName?: string;
  /** `next/image` sizes of the mockup, when its class makes it narrower than the stage. */
  mockupSizes?: string;
  priority?: boolean;
  /** Links the preview to the project's public address, when it has one. */
  linked?: boolean;
  /** Describes the visual to assistive technology, which otherwise skips it as decorative. */
  description?: string;
};

/** Same destination as the drawer's "view project" action, which is the accessible one, so this pointer shortcut stays out of the tab order. */
function PreviewLink({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      aria-hidden="true"
      className={LINK_CLASSNAME}
    >
      {children}
    </a>
  );
}

/**
 * The project's main visual, filling a `relative` stage: its frameless cover,
 * or its screens on devices, as resolved from its images and mockup options.
 */
export function ProjectPreview({
  locale,
  project,
  sizes,
  mockupClassName,
  mockupSizes = sizes,
  priority,
  linked = false,
  description,
}: ProjectPreviewProps) {
  const visual = resolveProjectVisual(project);
  const url = linked ? getPrimaryProjectUrl(project) : null;

  const preview =
    visual.kind === "cover" ? (
      <Image
        src={visual.src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className={COVER_CLASSNAME}
      />
    ) : (
      <ProjectMockup
        devices={visual.devices}
        title={project.title}
        mailLabels={mailClientLabels[locale]}
        sizes={mockupSizes}
        priority={priority}
        className={mockupClassName}
      />
    );

  const content = (
    <>
      {description && <span className="sr-only">{description}</span>}
      {url ? <PreviewLink url={url}>{preview}</PreviewLink> : preview}
    </>
  );

  if (!hasAnimatedScreen(visual)) return content;

  return (
    <ScreenMotionControl labels={mockupMotionLabels[locale]}>
      {content}
    </ScreenMotionControl>
  );
}
