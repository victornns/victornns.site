import type {
  GalleryItem,
  ProjectImages,
  ProjectMockupOptions,
} from "@/content/projects";

export type MockupDemo = {
  label: string;
  images?: ProjectImages;
  mockup?: ProjectMockupOptions;
  /** Renders the preview as a link, as the project drawer does. */
  linked?: boolean;
};

export type MockupDemoGroup = {
  title: string;
  demos: MockupDemo[];
};

// The only screenshots in the repository: a conventional one (shorter than a
// desktop screen) and a full-page one.
const SHORT =
  "/images/projects/galeriadorock.com.br/index/desktop-1440@2x-fullpage.avif";
const FULL = "/images/projects/loopa.digital/index/desktop-1440x3426@1x.avif";
const MISSING = "/images/projects/missing-example/desktop.png";

const ALL_DEVICES: ProjectImages = {
  desktop: SHORT,
  tablet: SHORT,
  mobile: SHORT,
};

export const MOCKUP_DEMO_GROUPS: MockupDemoGroup[] = [
  {
    title: "Modelos",
    demos: [
      { label: "browser (vaza o card)", images: { desktop: SHORT } },
      {
        label: "laptop",
        images: { desktop: SHORT },
        mockup: { desktop: "laptop" },
      },
      {
        label: "monitor",
        images: { desktop: SHORT },
        mockup: { desktop: "monitor" },
      },
      { label: "tablet", images: { tablet: SHORT } },
      { label: "celular", images: { mobile: SHORT } },
      { label: "cover sem moldura", images: { cover: SHORT } },
    ],
  },
  {
    title: "Composições",
    demos: [
      {
        label: "desktop + tablet · laptop",
        images: { desktop: SHORT, tablet: SHORT },
        mockup: { desktop: "laptop" },
      },
      {
        label: "desktop + celular · monitor",
        images: { desktop: SHORT, mobile: SHORT },
        mockup: { desktop: "monitor" },
      },
      { label: "tablet + celular", images: { tablet: SHORT, mobile: SHORT } },
      { label: "desktop + tablet + celular · browser", images: ALL_DEVICES },
      {
        label: "2 desktops · laptop",
        images: { desktop: [FULL, SHORT] },
        mockup: { desktop: "laptop" },
      },
      {
        label: "3 desktops · monitor",
        images: { desktop: [FULL, SHORT, FULL] },
        mockup: { desktop: "monitor" },
      },
    ],
  },
  {
    title: "Opções e fallbacks",
    demos: [
      {
        label: "sem URL (showAddress: false)",
        images: ALL_DEVICES,
        mockup: { desktop: "laptop", showAddress: false },
      },
      {
        label: "desktop: false",
        images: ALL_DEVICES,
        mockup: { desktop: false },
      },
      {
        label: "tudo false → desktop de fallback",
        images: ALL_DEVICES,
        mockup: { desktop: false, tablet: false, phone: false },
      },
      {
        label: "cover: false → dispositivos",
        images: { ...ALL_DEVICES, cover: SHORT },
        mockup: { cover: false, desktop: "laptop" },
      },
      { label: "sem imagens → skeleton", images: undefined },
      {
        label: "skeletons em todos os dispositivos",
        images: undefined,
        mockup: { desktop: "monitor", tablet: true, phone: true },
      },
      {
        label: "imagem ausente → skeleton",
        images: { desktop: MISSING },
        mockup: { desktop: "laptop" },
      },
      {
        label: "vários desktops ignoram tablet e celular",
        images: { desktop: [FULL, SHORT], tablet: SHORT, mobile: SHORT },
      },
      {
        label: "linked (clique abre o site)",
        images: { desktop: FULL },
        mockup: { desktop: "laptop", animation: "autoplay" },
        linked: true,
      },
    ],
  },
  {
    title: "Animação",
    demos: [
      {
        label: "autoplay · browser",
        images: { desktop: FULL },
        mockup: { animation: "autoplay" },
      },
      {
        label: "hover · laptop",
        images: { desktop: FULL },
        mockup: { desktop: "laptop", animation: "hover" },
      },
      {
        label: "hover · onLeave: pause",
        images: { desktop: FULL },
        mockup: {
          desktop: "laptop",
          animation: { trigger: "hover", onLeave: "pause" },
        },
      },
      {
        label: "returnToTop: jump · monitor",
        images: { desktop: FULL },
        mockup: {
          desktop: "monitor",
          animation: { trigger: "autoplay", returnToTop: "jump" },
        },
      },
      {
        label: "repeat: 1, returnToTop: none",
        images: { desktop: FULL },
        mockup: {
          desktop: "laptop",
          animation: { trigger: "autoplay", repeat: 1, returnToTop: "none" },
        },
      },
      {
        label: "pointer: false",
        images: { desktop: FULL },
        mockup: { animation: { trigger: "autoplay", pointer: false } },
      },
      {
        label: "tablet · speed: 1.2",
        images: { tablet: FULL },
        mockup: { animation: { trigger: "autoplay", speed: 1.2 } },
      },
      {
        label: "celular · duration: 8",
        images: { mobile: FULL },
        mockup: { animation: { trigger: "autoplay", duration: 8 } },
      },
      {
        label: "por dispositivo: autoplay / hover / disabled",
        images: { desktop: FULL, tablet: FULL, mobile: FULL },
        mockup: {
          desktop: "monitor",
          animation: {
            desktop: "autoplay",
            tablet: "hover",
            phone: "disabled",
          },
        },
      },
      {
        label: "imagem curta → fica parada",
        images: { desktop: SHORT },
        mockup: { desktop: "laptop", animation: "autoplay" },
      },
    ],
  },
  {
    title: "Navegação entre páginas",
    demos: [
      {
        label: "browser · 3 páginas · fade",
        images: { desktop: { pages: [FULL, SHORT, FULL] } },
        mockup: { animation: "autoplay" },
      },
      {
        label: "laptop · hover · click e stops",
        images: {
          desktop: {
            pages: [
              { src: FULL, stops: [0.3], click: { x: 0.3, y: 0.42 } },
              { src: FULL, stops: [0.5, 1] },
            ],
          },
        },
        mockup: { desktop: "laptop", animation: "hover" },
      },
      {
        label: "monitor · transition: slide",
        images: { desktop: { pages: [FULL, FULL] } },
        mockup: {
          desktop: "monitor",
          animation: { trigger: "autoplay", transition: "slide" },
        },
      },
      {
        label: "celular · toques e slide",
        images: { mobile: { pages: [FULL, FULL, FULL] } },
        mockup: { animation: "autoplay" },
      },
      {
        label: "tablet · fade, pause: 0.5",
        images: { tablet: { pages: [FULL, SHORT] } },
        mockup: {
          animation: { trigger: "autoplay", transition: "fade", pause: 0.5 },
        },
      },
      {
        label: "desktop + tablet + celular com fluxos",
        images: {
          desktop: { pages: [FULL, FULL] },
          tablet: { pages: [FULL, SHORT] },
          mobile: { pages: [FULL, FULL] },
        },
        mockup: { desktop: "monitor", animation: "autoplay" },
      },
      {
        label: "3 desktops com fluxos",
        images: {
          desktop: [{ pages: [FULL, FULL] }, FULL, { pages: [SHORT, FULL] }],
        },
        mockup: { animation: "autoplay" },
      },
      {
        label: "página ausente → primeira página parada",
        images: { desktop: { pages: [FULL, MISSING] } },
        mockup: { desktop: "laptop", animation: "autoplay" },
      },
    ],
  },
];

export const GALLERY_DEMO: GalleryItem[] = [
  SHORT,
  {
    images: { desktop: FULL },
    mockup: { desktop: "laptop", animation: "hover" },
  },
  { wide: true, images: { desktop: [FULL, SHORT, FULL] } },
  {
    images: { tablet: SHORT, mobile: SHORT },
    mockup: { animation: "autoplay" },
  },
  { images: { cover: SHORT } },
  {
    wide: true,
    images: { desktop: { pages: [FULL, FULL] }, tablet: FULL, mobile: FULL },
    mockup: { desktop: "monitor", animation: "autoplay" },
  },
];
