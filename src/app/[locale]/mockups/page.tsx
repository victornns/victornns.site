import { notFound } from "next/navigation";

import { getContent } from "@/content";
import type { Project } from "@/content/projects";
import { ProjectPreview } from "@/features/portfolio/projects/components/ProjectPreview";
import { ProjectGallery } from "@/features/portfolio/projects/drawer/ProjectGallery";
import type { Locale } from "@/i18n/config";
import { tw } from "@/lib/tailwind";

import { GALLERY_DEMO, MOCKUP_DEMO_GROUPS, type MockupDemo } from "./demos";

import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mockups",
  robots: { index: false, follow: false },
};

const STAGE_SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw";

const STAGE_CLASSNAME = tw`relative flex aspect-square items-center justify-center overflow-hidden bg-neutral-100`;

// Stretched over the tile so focusing it engages hover-triggered screens, as a card's title link does.
const TILE_LINK_CLASSNAME = tw`after:absolute after:inset-0 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black`;

type PageProps = {
  params: Promise<{ locale: Locale }>;
};

function toId(...parts: string[]): string {
  return parts
    .join("-")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function withDemo(base: Project, { images, mockup }: MockupDemo): Project {
  return { ...base, images, mockup };
}

function DemoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-wide-tracking text-lg font-bold">
        <span aria-hidden="true">{"//"}</span> {title}
      </h2>
      {children}
    </section>
  );
}

type DemoTileProps = {
  id: string;
  label: string;
  /** A linked preview is its own pointer target, so the caption stays plain text. */
  linked?: boolean;
  children: ReactNode;
};

function DemoTile({ id, label, linked, children }: DemoTileProps) {
  return (
    <figure id={id} className="group relative flex scroll-mt-8 flex-col gap-3">
      <div className={STAGE_CLASSNAME}>{children}</div>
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

function DemoGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {children}
    </div>
  );
}

/**
 * A playground for the projects' mockups, through the same components the
 * portfolio uses: every model, composition, option, fallback and animation,
 * then the gallery and the real projects. Development only.
 */
export default async function MockupsPage({ params }: PageProps) {
  if (process.env.NODE_ENV === "production") notFound();

  const { locale } = await params;
  const projects = getContent(locale).projects.items;
  const [base] = projects;

  return (
    <main className="mx-auto flex max-w-screen-3xl flex-col gap-20 px-6 py-16 lg:px-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-light">Mockups</h1>
        <p className="text-muted">
          Passe o mouse sobre um mockup ou navegue com Tab pelas legendas para
          ver as interações.
        </p>
      </header>

      {MOCKUP_DEMO_GROUPS.map((group) => (
        <DemoSection key={group.title} title={group.title}>
          <DemoGrid>
            {group.demos.map((demo) => {
              const id = toId(group.title, demo.label);
              return (
                <DemoTile
                  key={id}
                  id={id}
                  label={demo.label}
                  linked={demo.linked}
                >
                  <ProjectPreview
                    locale={locale}
                    project={withDemo(base, demo)}
                    sizes={STAGE_SIZES}
                    mockupClassName="w-11/12"
                    linked={demo.linked}
                  />
                </DemoTile>
              );
            })}
          </DemoGrid>
        </DemoSection>
      ))}

      <DemoSection title="Galeria interna">
        <div className="max-w-3xl">
          <ProjectGallery
            locale={locale}
            label="Galeria"
            project={{ ...base, images: { gallery: GALLERY_DEMO } }}
          />
        </div>
      </DemoSection>

      <DemoSection title="Projetos">
        <DemoGrid>
          {projects.map((project) => (
            <DemoTile key={project.id} id={project.id} label={project.title}>
              <ProjectPreview
                locale={locale}
                project={project}
                sizes={STAGE_SIZES}
                mockupClassName="w-11/12"
              />
            </DemoTile>
          ))}
        </DemoGrid>
      </DemoSection>
    </main>
  );
}
