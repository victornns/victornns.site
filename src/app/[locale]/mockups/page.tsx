import { notFound } from "next/navigation";

import { getContent } from "@/content";
import type {
  DesktopDevice,
  Project,
  ProjectImages,
  ProjectMockupOptions,
} from "@/content/projects";
import { ProjectPreview } from "@/features/portfolio/projects/components/ProjectPreview";
import type { Locale } from "@/i18n/config";
import { tw } from "@/lib/tailwind";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mockups",
  robots: { index: false, follow: false },
};

const DESKTOP_DEVICES: DesktopDevice[] = ["browser", "laptop", "monitor"];

const STAGE_SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw";

const STAGE_CLASSNAME = tw`relative flex aspect-square items-center justify-center overflow-hidden bg-neutral-100`;

const TILE_LINK_CLASSNAME = tw`after:absolute after:inset-0 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black`;

type Variant = {
  id: string;
  label: string;
  project: Project;
  linked?: boolean;
};

type VariantGroup = {
  title: string;
  variants: Variant[];
};

type VariantSpec = {
  label: string;
  images?: ProjectImages;
  mockup?: ProjectMockupOptions;
  linked?: boolean;
};

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

function slugifyLabel(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function buildGroup(
  base: Project,
  title: string,
  specs: VariantSpec[],
): VariantGroup {
  return {
    title,
    variants: specs.map(({ label, images, mockup, linked }) => ({
      id: slugifyLabel(`${title}-${label}`),
      label,
      project: { ...base, images, mockup },
      linked,
    })),
  };
}

function perDesktopDevice(
  images: ProjectImages | undefined,
  mockup: ProjectMockupOptions = {},
): VariantSpec[] {
  return DESKTOP_DEVICES.map((device) => ({
    label: device,
    images,
    mockup: { ...mockup, desktop: device },
  }));
}

function withAndWithoutAddress(
  label: string,
  images: ProjectImages,
  mockup: ProjectMockupOptions = {},
): VariantSpec[] {
  return [
    { label: `${label} · com URL`, images, mockup },
    {
      label: `${label} · sem URL`,
      images,
      mockup: { ...mockup, showAddress: false },
    },
  ];
}

function buildVariantGroups(base: Project, sample: string): VariantGroup[] {
  const screens: ProjectImages = {
    desktop: sample,
    tablet: sample,
    mobile: sample,
  };

  return [
    buildGroup(base, "Desktop", perDesktopDevice({ desktop: sample })),
    buildGroup(
      base,
      "Desktop + celular",
      perDesktopDevice({ desktop: sample, mobile: sample }),
    ),
    buildGroup(
      base,
      "Desktop + tablet",
      perDesktopDevice({ desktop: sample, tablet: sample }),
    ),
    buildGroup(base, "Desktop + tablet + celular", perDesktopDevice(screens)),
    buildGroup(base, "Sem desktop", [
      { label: "somente celular", images: { mobile: sample } },
      { label: "somente tablet", images: { tablet: sample } },
      { label: "tablet + celular", images: { tablet: sample, mobile: sample } },
    ]),
    buildGroup(base, "Placeholders (sem screenshots)", [
      { label: "sem imagens nem opções", images: undefined },
      ...perDesktopDevice(undefined, { tablet: true, phone: true }),
    ]),
    buildGroup(base, "Opções sobrepondo as imagens", [
      {
        label: "desktop: false",
        images: screens,
        mockup: { desktop: false },
      },
      {
        label: "tablet: false, phone: false",
        images: screens,
        mockup: { tablet: false, phone: false },
      },
      {
        label: "tudo false (fallback desktop)",
        images: screens,
        mockup: { desktop: false, tablet: false, phone: false },
      },
    ]),
    buildGroup(base, "URL", [
      ...DESKTOP_DEVICES.flatMap((device) =>
        withAndWithoutAddress(device, { desktop: sample }, { desktop: device }),
      ),
      ...withAndWithoutAddress("tablet", { tablet: sample }),
      ...withAndWithoutAddress("celular", { mobile: sample }),
      ...withAndWithoutAddress("desktop + tablet + celular", screens),
    ]),
    buildGroup(base, "Cover", [
      { label: "cover (sem moldura)", images: { ...screens, cover: sample } },
      {
        label: "cover: false",
        images: { ...screens, cover: sample },
        mockup: { cover: false, desktop: "laptop" },
      },
      {
        label: "linked (clique abre o site)",
        images: { desktop: sample, mobile: sample },
        linked: true,
      },
    ]),
  ];
}

function MockupTile({ id, label, project, linked }: Variant) {
  return (
    <figure id={id} className="group relative flex scroll-mt-8 flex-col gap-3">
      <div className={STAGE_CLASSNAME}>
        <ProjectPreview
          project={project}
          sizes={STAGE_SIZES}
          mockupClassName="w-11/12"
          linked={linked}
        />
      </div>
      <figcaption className="text-wide-tracking text-xs">
        {linked ? (
          label
        ) : (
          <a href={`#${id}`} className={TILE_LINK_CLASSNAME}>
            {label}
          </a>
        )}
      </figcaption>
    </figure>
  );
}

function MockupGrid({ title, variants }: VariantGroup) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-wide-tracking text-lg font-bold">
        <span aria-hidden="true">{"//"}</span> {title}
      </h2>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {variants.map((variant) => (
          <MockupTile key={variant.id} {...variant} />
        ))}
      </div>
    </section>
  );
}

export default async function MockupsPage({ params }: PageProps) {
  if (process.env.NODE_ENV === "production") notFound();

  const { locale } = await params;
  const projects = getContent(locale).projects.items;
  const sample = projects.find((project) => project.images?.desktop)?.images
    ?.desktop;
  const variantGroups = sample ? buildVariantGroups(projects[0], sample) : [];

  const projectGroup: VariantGroup = {
    title: "Projetos",
    variants: projects.map((project) => ({
      id: project.id,
      label: project.title,
      project,
    })),
  };

  return (
    <main className="mx-auto flex max-w-screen-3xl flex-col gap-20 px-6 py-16 lg:px-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-light">Mockups</h1>
        <p className="text-muted">
          Passe o mouse sobre um mockup ou navegue com Tab pelas legendas para
          ver as interações.
        </p>
      </header>

      {variantGroups.map((group) => (
        <MockupGrid key={group.title} {...group} />
      ))}

      <MockupGrid {...projectGroup} />
    </main>
  );
}
