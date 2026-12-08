import Image from "next/image";

import type { GalleryMockup, Project } from "@/content/projects";
import { ProjectPreview } from "@/features/portfolio/projects/components/ProjectPreview";
import type { Locale } from "@/i18n/config";
import { joinClassNames, tw } from "@/lib/tailwind";

const GALLERY_IMAGE_SIZES =
  "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw";

// The drawer panel is 90vw, then 70vw from `md` and 50vw from `lg`.
const WIDE_IMAGE_SIZES =
  "(min-width: 1024px) 50vw, (min-width: 768px) 70vw, 90vw";

// The wide mockup's share of its stage: 4/5, then 3/5 from `sm`.
const WIDE_MOCKUP_CLASSNAME = tw`w-4/5 sm:w-3/5`;
const WIDE_MOCKUP_SIZES =
  "(min-width: 1024px) 30vw, (min-width: 768px) 42vw, (min-width: 640px) 54vw, 72vw";

// Taller than 16:9 so compositions of several devices fit, with room around them.
const WIDE_STAGE_CLASSNAME = tw`aspect-[4/3] sm:col-span-2 sm:aspect-[3/2]`;

const STAGE_CLASSNAME = tw`group relative flex items-center justify-center overflow-hidden bg-neutral-100`;

type ProjectGalleryProps = {
  locale: Locale;
  label: string;
  project: Project;
};

/** The project as the gallery entry shows it: its own images and mockup options, keeping the title and links. */
function getMockupProject(project: Project, item: GalleryMockup): Project {
  return { ...project, images: item.images, mockup: item.mockup };
}

export function ProjectGallery({
  locale,
  label,
  project,
}: ProjectGalleryProps) {
  const items = project.images?.gallery;
  if (!items?.length) return null;

  return (
    <section className="space-y-4">
      <h3 className="text-wide-tracking text-xs text-muted">{label}</h3>

      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((item, index) => {
          const description = `${project.title} (${index + 1}/${items.length})`;

          if (typeof item === "string") {
            return (
              <li
                key={item}
                className={joinClassNames(STAGE_CLASSNAME, "aspect-[4/3]")}
              >
                <Image
                  src={item}
                  alt={description}
                  fill
                  sizes={GALLERY_IMAGE_SIZES}
                  className="object-contain"
                />
              </li>
            );
          }

          return (
            <li
              key={index}
              className={joinClassNames(
                STAGE_CLASSNAME,
                item.wide ? WIDE_STAGE_CLASSNAME : "aspect-[4/3]",
              )}
            >
              <ProjectPreview
                locale={locale}
                project={getMockupProject(project, item)}
                description={description}
                sizes={item.wide ? WIDE_IMAGE_SIZES : GALLERY_IMAGE_SIZES}
                mockupClassName={item.wide ? WIDE_MOCKUP_CLASSNAME : "w-11/12"}
                mockupSizes={item.wide ? WIDE_MOCKUP_SIZES : undefined}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
