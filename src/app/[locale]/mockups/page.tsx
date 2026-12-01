import { notFound } from "next/navigation";

import { getContent } from "@/content";
import type {
  DesktopDevice,
  Project,
  ProjectImages,
  ProjectMockupOptions,
} from "@/content/projects";
import { ProjectPreview } from "@/features/portfolio/projects/components/ProjectPreview";
import { ProjectGallery } from "@/features/portfolio/projects/drawer/ProjectGallery";
import type { Locale } from "@/i18n/config";
import { tw } from "@/lib/tailwind";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mockups",
  robots: { index: false, follow: false },
};

const DESKTOP_DEVICES: DesktopDevice[] = ["browser", "laptop", "monitor"];

const SAMPLE_SCREENSHOT =
  "/images/projects/site-oficial-galeria-do-rock/desktop.png";
const FULL_PAGE_SCREENSHOT =
  "/images/projects/site-institucional-loopa-digital/desktop.png";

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

function buildMultiDesktopGroups(base: Project): VariantGroup[] {
  return [
    buildGroup(
      base,
      "2 desktops",
      perDesktopDevice({ desktop: [FULL_PAGE_SCREENSHOT, SAMPLE_SCREENSHOT] }),
    ),
    buildGroup(
      base,
      "3 desktops",
      perDesktopDevice({
        desktop: [
          FULL_PAGE_SCREENSHOT,
          SAMPLE_SCREENSHOT,
          FULL_PAGE_SCREENSHOT,
        ],
      }),
    ),
    buildGroup(base, "3 desktops · extras", [
      {
        label: "autoplay",
        images: {
          desktop: [
            FULL_PAGE_SCREENSHOT,
            FULL_PAGE_SCREENSHOT,
            FULL_PAGE_SCREENSHOT,
          ],
        },
        mockup: { scroll: "autoplay" },
      },
      {
        label: "hover · laptop",
        images: {
          desktop: [
            FULL_PAGE_SCREENSHOT,
            FULL_PAGE_SCREENSHOT,
            FULL_PAGE_SCREENSHOT,
          ],
        },
        mockup: { desktop: "laptop", scroll: "hover" },
      },
      {
        label: "sem URL · monitor",
        images: {
          desktop: [FULL_PAGE_SCREENSHOT, SAMPLE_SCREENSHOT, SAMPLE_SCREENSHOT],
        },
        mockup: { desktop: "monitor", showAddress: false },
      },
      {
        label: "com tablet e celular (ignorados)",
        images: {
          desktop: [FULL_PAGE_SCREENSHOT, SAMPLE_SCREENSHOT],
          tablet: SAMPLE_SCREENSHOT,
          mobile: SAMPLE_SCREENSHOT,
        },
      },
    ]),
  ];
}

function buildGalleryProject(base: Project): Project {
  const fullPage = FULL_PAGE_SCREENSHOT;
  const sample = SAMPLE_SCREENSHOT;

  return {
    ...base,
    images: {
      gallery: [
        sample,
        {
          images: { desktop: fullPage },
          mockup: { desktop: "laptop", scroll: "hover" },
        },
        {
          wide: true,
          images: { desktop: [fullPage, sample, fullPage] },
          mockup: { desktop: "browser" },
        },
        {
          images: { tablet: sample, mobile: sample },
          mockup: { scroll: "autoplay" },
        },
        { images: { cover: sample } },
        {
          wide: true,
          images: { desktop: fullPage, tablet: fullPage, mobile: fullPage },
          mockup: { desktop: "monitor", scroll: "autoplay" },
        },
        { images: {}, mockup: { desktop: "laptop" } },
      ],
    },
  };
}

function buildNavigationGroup(base: Project): VariantGroup {
  const full = FULL_PAGE_SCREENSHOT;
  const sample = SAMPLE_SCREENSHOT;

  return buildGroup(base, "Navegação entre páginas", [
    {
      label: "browser · 3 páginas · autoplay",
      images: { desktop: { pages: [full, sample, full] } },
      mockup: { scroll: "autoplay" },
    },
    {
      label: "laptop · hover · clique e stops definidos",
      images: {
        desktop: {
          pages: [
            { src: full, stops: [0.3], click: { x: 0.3, y: 0.42 } },
            { src: full, stops: [0.5, 1] },
          ],
        },
      },
      mockup: { desktop: "laptop", scroll: "hover" },
    },
    {
      label: "monitor · transition: slide",
      images: { desktop: { pages: [full, full] } },
      mockup: {
        desktop: "monitor",
        scroll: { trigger: "autoplay", transition: "slide" },
      },
    },
    {
      label: "celular · toque, slide",
      images: { mobile: { pages: [full, full, full] } },
      mockup: { scroll: "autoplay" },
    },
    {
      label: "tablet · transition: fade, pause: 0.5",
      images: { tablet: { pages: [full, sample] } },
      mockup: {
        scroll: { trigger: "autoplay", transition: "fade", pause: 0.5 },
      },
    },
    {
      label: "pointer: false",
      images: { desktop: { pages: [full, full] } },
      mockup: { scroll: { trigger: "autoplay", pointer: false } },
    },
    {
      label: "hover · onLeave: pause",
      images: { desktop: { pages: [full, full] } },
      mockup: { scroll: { trigger: "hover", onLeave: "pause" } },
    },
    {
      label: "1 página com cursor (retrocompatível)",
      images: { desktop: full },
      mockup: { desktop: "laptop", scroll: "autoplay" },
    },
    {
      label: "desktop + tablet + celular com fluxos",
      images: {
        desktop: { pages: [full, full] },
        tablet: { pages: [full, sample] },
        mobile: { pages: [full, full] },
      },
      mockup: { desktop: "monitor", scroll: "autoplay" },
    },
    {
      label: "3 desktops com fluxos",
      images: {
        desktop: [{ pages: [full, full] }, full, { pages: [sample, full] }],
      },
      mockup: { scroll: "autoplay" },
    },
  ]);
}

function buildScrollGroup(base: Project, fullPage: string): VariantGroup {
  const screens: ProjectImages = {
    desktop: fullPage,
    tablet: fullPage,
    mobile: fullPage,
  };

  return buildGroup(base, "Scroll animation", [
    {
      label: "browser · autoplay",
      images: { desktop: fullPage },
      mockup: { scroll: "autoplay" },
    },
    {
      label: "laptop · hover",
      images: { desktop: fullPage },
      mockup: { desktop: "laptop", scroll: "hover" },
    },
    {
      label: "monitor · autoplay, returnToTop: jump",
      images: { desktop: fullPage },
      mockup: {
        desktop: "monitor",
        scroll: { trigger: "autoplay", returnToTop: "jump" },
      },
    },
    {
      label: "tablet · speed: 1.2",
      images: { tablet: fullPage },
      mockup: { scroll: { trigger: "autoplay", speed: 1.2 } },
    },
    {
      label: "celular · duration: 8s",
      images: { mobile: fullPage },
      mockup: { scroll: { trigger: "autoplay", duration: 8 } },
    },
    {
      label: "repeat: 1, returnToTop: none",
      images: { desktop: fullPage },
      mockup: {
        desktop: "laptop",
        scroll: { trigger: "autoplay", repeat: 1, returnToTop: "none" },
      },
    },
    {
      label: "por dispositivo (desktop autoplay, tablet hover, celular off)",
      images: screens,
      mockup: {
        scroll: { desktop: "autoplay", tablet: "hover", phone: "disabled" },
      },
    },
    {
      label: "todos · hover",
      images: screens,
      mockup: { desktop: "monitor", scroll: "hover" },
    },
    {
      label: "imagem convencional (sem rolagem)",
      images: { desktop: SAMPLE_SCREENSHOT },
      mockup: { desktop: "laptop", scroll: "autoplay" },
    },
  ]);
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
  const variantGroups = [
    buildNavigationGroup(projects[0]),
    ...buildMultiDesktopGroups(projects[0]),
    buildScrollGroup(projects[0], FULL_PAGE_SCREENSHOT),
    ...buildVariantGroups(projects[0], SAMPLE_SCREENSHOT),
  ];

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

      <section className="flex max-w-3xl flex-col gap-6">
        <h2 className="text-wide-tracking text-lg font-bold">
          <span aria-hidden="true">{"//"}</span> Galeria interna
        </h2>
        <ProjectGallery
          label="Galeria"
          project={buildGalleryProject(projects[0])}
        />
      </section>

      <MockupGrid {...projectGroup} />
    </main>
  );
}
