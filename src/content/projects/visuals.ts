import { BRADESCO_EMAILS } from "@/content/projects/bradescoEmails";
import type {
  DesktopDevice,
  GalleryMockup,
  Project,
} from "@/content/projects/types";
import { padNumber } from "@/lib/format";

type ProjectVisuals = Pick<Project, "images" | "mockup">;

type Device = "desktop" | "tablet" | "mobile";

const WIDTHS: Record<Device, number> = {
  desktop: 1440,
  tablet: 820,
  mobile: 420,
};

function shot(site: string, device: Device, page = "index") {
  return `/images/projects/${site}/${page}/${device}-${WIDTHS[device]}@2x-fullpage.avif`;
}

function responsive(site: string, page?: string) {
  return {
    desktop: shot(site, "desktop", page),
    mobile: shot(site, "mobile", page),
  };
}

function galleryPage(
  site: string,
  page: string,
  desktop: DesktopDevice = "laptop",
): GalleryMockup {
  return {
    images: responsive(site, page),
    mockup: { desktop, animation: "hover" },
  };
}

/** A page on all three devices, across the gallery's full width. */
function galleryShowcase(
  site: string,
  page: string,
  desktop: DesktopDevice = "laptop",
): GalleryMockup {
  return {
    images: {
      ...responsive(site, page),
      tablet: shot(site, "tablet", page),
    },
    mockup: { desktop, animation: "hover" },
    wide: true,
  };
}

const EBOOK_CREATOR = "ebook-creator-demo.vercel.app";
const BLOG_STARTER = "nextjs-markdown-blog-starter.vercel.app";
const BROWSER_CAPTURE = "github.com/browser-capture-cli";
const AZA8 = "aza8.com.br";
const SAO_LUCAS = "saolucas.com.br";
const VPL = "vplprotecao.com.br";
const DIGIMAIS = "bancodigimais.com.br";
const ARTEC = "artecrevestimentos.com.br";
const M2B = "m2bpro.com.br";
const KT = "kt.com.br";
const CASA = "produtos.casacortinasepersianas.com.br";
const MEMORIAL = "memorialavarc.com.br";
const GOOD_SPINE = "travesseiro.goodspine.com.br";
const GALERIA = "galeriadorock.com.br";
const DVL = "constelacaodvl.com.br";
const DIA = "franquiadia.com.br";
const ONBOARDING = "banco.bradesco/onboarding-classic";
const INDIGENAS = "indigenaspor.ai";
const SURVEYS = "banco.bradesco/pesquisa-satisfacao";
const BRADESCO_SITES = "banco.bradesco/websites";
const EMAILS = "banco.bradesco/emails";
const PROMOS = "banco.bradesco/promocoes";
const AMEX = "onedigital-478-19_ofertas_amex-b9df3ae11ce7";
const SUPER_BOWL = "onedigital-560-19_promo-visa-super-bowl-2019-79f8d7ab8902";
const QUIZ = "onedigital-560-19_promo-visa-super-bowl-2019_quiz-93e98fc9e3";
const VEM_QUE_TEM = "onedigital-561-19_promo-vem-que-tem-1c01b0d23d40";
const AGRO = "onedigital-606-19_bradesco-promo-agro-35f7cae9e484";
const PONTOS = "onedigital-614_19_promo_gaste_ganhe_2019-30e94515b97b";
// This capture has the whole header, unlike the campaign's full-page one.
const AGRO_DESKTOP = `/images/projects/${PROMOS}/${AGRO}/bradesco-forca-no-campo-desktop-1265x3936@1x.avif`;
const CARTAO_VIRTUAL = `/images/projects/${PROMOS}/onedigital_cartao-virtual/bradesco-cartao-virtual-desktop-1265x3886@1x.avif`;
const SINAI = "sinaiasset.com.br";
// The only desktop-width capture of this page has the filters open.
const ARTEC_PRODUCTS_DESKTOP = `/images/projects/${ARTEC}/produtos/desktop-filter-desktop-1440x2498@2x.avif`;
const ARTEC_PRODUCTS_MOBILE = `/images/projects/${ARTEC}/produtos/mobile-420x2674@2x.avif`;
const ARTEC_PRODUCTS_TABLET = `/images/projects/${ARTEC}/produtos/tablet-820x2111@2x.avif`;
const ARTEC_FILTERS_MOBILE = `/images/projects/${ARTEC}/produtos/mobile-filter-mobile-420x1274@2x.avif`;

/** An email of the Bradesco inbox, open in a mail client. */
function bradescoEmail(open: number): GalleryMockup {
  const folder = padNumber(open + 1);

  return {
    images: {
      // Captured at the email's own width, not the sites' desktop one.
      desktop: `/images/projects/${EMAILS}/${folder}/desktop-715@2x-fullpage.avif`,
      mobile: shot(EMAILS, "mobile", folder),
    },
    mockup: {
      desktop: "laptop",
      animation: "hover",
      mail: { inbox: BRADESCO_EMAILS, open },
    },
  };
}

function casaVariant(variant: string) {
  return `/images/projects/${CASA}/variantes/variante-${variant}-tablet-421x968@2x.avif`;
}

/**
 * Screenshots and mockup of each project, by its `id`, shared by every locale.
 * Click positions and scroll stops are measured on the screenshots themselves.
 */
export const projectVisuals: Partial<Record<string, ProjectVisuals>> = {
  // The ebook pages are wider than a phone's screen, so the preview is only
  // shown on desktop.
  "ebook-creator": {
    images: {
      desktop: {
        pages: [
          { src: shot(EBOOK_CREATOR, "desktop"), click: { x: 0.33, y: 0.435 } },
          {
            src: shot(EBOOK_CREATOR, "desktop", "preview/demo"),
            stops: [0.2, 0.4],
          },
        ],
      },
      tablet: shot(EBOOK_CREATOR, "tablet"),
      mobile: shot(EBOOK_CREATOR, "mobile"),
      gallery: [
        {
          images: {
            desktop: shot(EBOOK_CREATOR, "desktop", "preview/demo"),
          },
          mockup: { desktop: "laptop", animation: "hover" },
          wide: true,
        },
        {
          images: {
            desktop: shot(EBOOK_CREATOR, "desktop", "preview/covers-showcase"),
          },
          mockup: { desktop: "laptop", animation: "hover" },
        },
        {
          images: {
            desktop: shot(
              EBOOK_CREATOR,
              "desktop",
              "preview/components-reference",
            ),
          },
          mockup: { desktop: "laptop", animation: "hover" },
        },
      ],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "browser-capture-cli": {
    images: { desktop: shot(BROWSER_CAPTURE, "desktop") },
    mockup: { desktop: "laptop", showAddress: false },
  },

  "nextjs-markdown-blog-starter": {
    images: {
      desktop: {
        pages: [
          { src: shot(BLOG_STARTER, "desktop"), click: { x: 0.495, y: 0.106 } },
          {
            src: shot(BLOG_STARTER, "desktop", "modern-javascript-features"),
            stops: [0.4],
          },
        ],
      },
      tablet: shot(BLOG_STARTER, "tablet"),
      mobile: {
        pages: [
          { src: shot(BLOG_STARTER, "mobile"), click: { x: 0.42, y: 0.164 } },
          {
            src: shot(BLOG_STARTER, "mobile", "modern-javascript-features"),
            stops: [0.3],
          },
        ],
      },
      gallery: [
        galleryPage(BLOG_STARTER, "javascript"),
        galleryPage(BLOG_STARTER, "modern-javascript-features"),
      ],
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "onepage-institucional-aza8": {
    images: responsive(AZA8),
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "landing-page-sao-lucas-medical-tech": {
    images: responsive(SAO_LUCAS),
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "landing-page-vpl-protecao-veicular": {
    images: responsive(VPL),
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "site-corporativo-banco-digimais": {
    images: {
      desktop: {
        pages: [
          { src: shot(DIGIMAIS, "desktop"), click: { x: 0.327, y: 0.379 } },
          { src: shot(DIGIMAIS, "desktop", "financiamentos"), stops: [0.5] },
        ],
      },
      mobile: {
        pages: [
          { src: shot(DIGIMAIS, "mobile"), click: { x: 0.18, y: 0.318 } },
          { src: shot(DIGIMAIS, "mobile", "financiamentos"), stops: [0.4] },
        ],
      },
      gallery: [
        galleryShowcase(DIGIMAIS, "sobre-nos"),
        galleryPage(DIGIMAIS, "financiamentos"),
        galleryPage(DIGIMAIS, "capital-de-giro"),
        galleryPage(DIGIMAIS, "educacao-financeira"),
        galleryPage(DIGIMAIS, "relacao-com-investidores"),
      ],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "site-institucional-sinai-asset": {
    images: responsive(SINAI),
    mockup: { desktop: "laptop" },
  },

  // The benefits and facilities captures are left out: their header photo
  // never loaded.
  "onboarding-classic-bradesco": {
    images: {
      desktop: {
        pages: [
          { src: shot(ONBOARDING, "desktop"), click: { x: 0.348, y: 0.55 } },
          {
            src: shot(ONBOARDING, "desktop", "chave-de-seguranca"),
            stops: [0.5],
          },
        ],
      },
      mobile: {
        pages: [
          { src: shot(ONBOARDING, "mobile"), click: { x: 0.662, y: 0.542 } },
          {
            src: shot(ONBOARDING, "mobile", "chave-de-seguranca"),
            stops: [0.4],
          },
        ],
      },
      // Every page opens on the same header, so one entry browses them
      // instead of repeating it in several.
      gallery: [
        {
          images: {
            desktop: {
              pages: [
                {
                  src: shot(ONBOARDING, "desktop", "acesso-a-conta"),
                  stops: [0.6],
                  click: { x: 0.196, y: 0.249 },
                },
                shot(ONBOARDING, "desktop", "atendimento"),
              ],
            },
            tablet: {
              pages: [
                shot(ONBOARDING, "tablet", "acesso-a-conta"),
                shot(ONBOARDING, "tablet", "atendimento"),
              ],
            },
            mobile: {
              pages: [
                {
                  src: shot(ONBOARDING, "mobile", "acesso-a-conta"),
                  stops: [0.5],
                  click: { x: 0.338, y: 0.287 },
                },
                {
                  src: shot(ONBOARDING, "mobile", "atendimento"),
                  stops: [0.5],
                },
              ],
            },
          },
          mockup: { desktop: "laptop", animation: "hover" },
          wide: true,
        },
      ],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "pesquisas-satisfacao-websites-bradesco": {
    images: {
      desktop: [
        shot(BRADESCO_SITES, "desktop", "01"),
        shot(BRADESCO_SITES, "desktop", "07"),
        shot(SURVEYS, "desktop", "01"),
      ],
      mobile: [
        shot(SURVEYS, "mobile", "02"),
        shot(BRADESCO_SITES, "mobile", "04"),
      ],
      gallery: [
        galleryPage(SURVEYS, "01"),
        // This survey was only captured on a phone.
        {
          images: { mobile: shot(SURVEYS, "mobile", "02") },
          mockup: { animation: "hover" },
        },
        galleryPage(BRADESCO_SITES, "01"),
        galleryPage(BRADESCO_SITES, "02"),
        galleryPage(BRADESCO_SITES, "03"),
        galleryPage(BRADESCO_SITES, "04"),
        galleryPage(BRADESCO_SITES, "05"),
        galleryPage(BRADESCO_SITES, "06"),
        galleryPage(BRADESCO_SITES, "07"),
        galleryPage(BRADESCO_SITES, "08"),
      ],
    },
    mockup: { desktop: "browser", showAddress: false },
  },

  "email-marketing-bradesco": {
    images: {
      ...bradescoEmail(0).images,
      gallery: BRADESCO_EMAILS.map((_, index) => ({
        ...bradescoEmail(index),
        // An odd count: the first spans the row so the rest pair up.
        wide: index === 0,
      })),
    },
    mockup: bradescoEmail(0).mockup,
  },

  "landing-pages-promocoes-bradesco": {
    images: {
      desktop: [
        shot(PROMOS, "desktop", PONTOS),
        AGRO_DESKTOP,
        shot(PROMOS, "desktop", VEM_QUE_TEM),
      ],
      mobile: [
        shot(PROMOS, "mobile", `${QUIZ}/quiz.shtm`),
        shot(PROMOS, "mobile", AMEX),
      ],
      gallery: [
        galleryPage(PROMOS, PONTOS),
        {
          images: {
            desktop: AGRO_DESKTOP,
            mobile: shot(PROMOS, "mobile", AGRO),
          },
          mockup: { desktop: "laptop", animation: "hover" },
        },
        galleryPage(PROMOS, VEM_QUE_TEM),
        galleryPage(PROMOS, AMEX),
        galleryPage(PROMOS, SUPER_BOWL),
        {
          images: { desktop: CARTAO_VIRTUAL },
          mockup: { desktop: "laptop", animation: "hover" },
        },
        {
          // The Super Bowl quiz, from sign-in to result.
          images: {
            desktop: {
              pages: [
                shot(PROMOS, "desktop", QUIZ),
                shot(PROMOS, "desktop", `${QUIZ}/quiz.shtm`),
                shot(PROMOS, "desktop", `${QUIZ}/sucesso.shtm`),
              ],
            },
            mobile: {
              pages: [
                shot(PROMOS, "mobile", QUIZ),
                shot(PROMOS, "mobile", `${QUIZ}/quiz.shtm`),
                shot(PROMOS, "mobile", `${QUIZ}/sucesso.shtm`),
              ],
            },
          },
          mockup: { desktop: "laptop", animation: "hover" },
          wide: true,
        },
      ],
    },
    mockup: { desktop: "browser", showAddress: false },
  },

  // Desktop only: the narrower captures crop the header's title.
  "landing-page-indigenas-por-ai": {
    images: { desktop: shot(INDIGENAS, "desktop") },
    mockup: { animation: "hover" },
  },

  "cms-artec-revestimentos": {
    images: {
      desktop: {
        pages: [
          { src: shot(ARTEC, "desktop"), click: { x: 0.14, y: 0.508 } },
          { src: ARTEC_PRODUCTS_DESKTOP, click: { x: 0.671, y: 0.192 } },
          shot(ARTEC, "desktop", "produto/example"),
        ],
      },
      mobile: {
        pages: [
          { src: shot(ARTEC, "mobile"), click: { x: 0.5, y: 0.483 } },
          { src: ARTEC_PRODUCTS_MOBILE, click: { x: 0.681, y: 0.18 } },
          shot(ARTEC, "mobile", "produto/example"),
        ],
      },
      gallery: [
        galleryShowcase(ARTEC, "sobre", "monitor"),
        {
          images: {
            desktop: ARTEC_PRODUCTS_DESKTOP,
            tablet: ARTEC_PRODUCTS_TABLET,
            mobile: ARTEC_PRODUCTS_MOBILE,
          },
          mockup: { desktop: "monitor", animation: "hover" },
          wide: true,
        },
        galleryShowcase(ARTEC, "produto/example", "monitor"),
        galleryShowcase(ARTEC, "ambientes", "monitor"),
        {
          // Opening the product filters on a phone.
          images: {
            mobile: {
              pages: [
                { src: ARTEC_PRODUCTS_MOBILE, click: { x: 0.16, y: 0.095 } },
                { src: ARTEC_FILTERS_MOBILE, stops: [0] },
              ],
            },
          },
          mockup: {
            showAddress: false,
            animation: { trigger: "hover", transition: "fade" },
          },
        },
      ],
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "cms-institucional-para-m2b-pro": {
    images: {
      desktop: {
        pages: [
          { src: shot(M2B, "desktop"), click: { x: 0.14, y: 0.664 } },
          shot(M2B, "desktop", "criadores"),
        ],
      },
      mobile: {
        pages: [
          { src: shot(M2B, "mobile"), click: { x: 0.456, y: 0.381 } },
          { src: shot(M2B, "mobile", "cases"), stops: [0.5] },
        ],
      },
      gallery: [
        galleryShowcase(M2B, "sobre"),
        galleryPage(M2B, "cases"),
        galleryPage(M2B, "criadores"),
        galleryPage(M2B, "criador/example"),
        galleryPage(M2B, "contato"),
      ],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "site-corporativo-kt-retailing": {
    images: {
      desktop: {
        pages: [
          { src: shot(KT, "desktop"), click: { x: 0.44, y: 0.4 } },
          shot(KT, "desktop", "projetos"),
        ],
      },
      mobile: {
        pages: [
          { src: shot(KT, "mobile"), click: { x: 0.31, y: 0.415 } },
          { src: shot(KT, "mobile", "projetos"), stops: [0.5] },
        ],
      },
      gallery: [
        galleryShowcase(KT, "projeto/mobly-marginal-tiete", "monitor"),
        galleryPage(KT, "projetos", "monitor"),
        galleryPage(KT, "empresa", "monitor"),
      ],
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "site-estatico-casa-cortinas-persianas": {
    images: {
      desktop: {
        pages: [
          { src: shot(CASA, "desktop"), click: { x: 0.59, y: 0.455 } },
          { src: shot(CASA, "desktop", "cortinas"), stops: [0.2] },
        ],
      },
      mobile: {
        pages: [
          { src: shot(CASA, "mobile"), click: { x: 0.5, y: 0.576 } },
          { src: shot(CASA, "mobile", "cortinas"), stops: [0.18] },
        ],
      },
      gallery: [
        galleryShowcase(CASA, "modelo"),
        {
          images: {
            desktop: {
              pages: [
                { src: shot(CASA, "desktop", "persianas"), stops: [0.3] },
              ],
            },
            mobile: {
              pages: [
                { src: shot(CASA, "mobile", "persianas"), stops: [0.25] },
              ],
            },
          },
          mockup: { desktop: "laptop", animation: "hover" },
        },
        {
          // The product configurator, switching fabric.
          images: {
            mobile: {
              pages: [
                { src: casaVariant("c"), click: { x: 0.41, y: 0.655 } },
                { src: casaVariant("d"), click: { x: 0.15, y: 0.655 } },
                casaVariant("f"),
              ],
            },
          },
          mockup: {
            showAddress: false,
            animation: { trigger: "hover", transition: "fade" },
          },
        },
      ],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "memorial-avarc-homenagem-covid19": {
    images: {
      ...responsive(MEMORIAL),
      gallery: [
        galleryShowcase(MEMORIAL, "sobre"),
        { ...galleryPage(MEMORIAL, "depoimento"), wide: true },
      ],
    },
    mockup: { desktop: "laptop" },
  },

  "landing-page-promocional-good-spine": {
    images: {
      desktop: {
        pages: [{ src: shot(GOOD_SPINE, "desktop"), stops: [0.4, 0.64] }],
      },
      mobile: {
        pages: [{ src: shot(GOOD_SPINE, "mobile"), stops: [0.12, 0.25] }],
      },
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "site-institucional-loopa-digital": {
    images: {
      desktop: "/images/projects/loopa.digital/index/desktop-1440x3426@1x.avif",
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "site-oficial-galeria-do-rock": {
    images: {
      ...responsive(GALERIA),
      tablet: shot(GALERIA, "tablet"),
    },
    mockup: { desktop: "laptop" },
  },

  "blog-autoral-juliao-coelho": {
    images: {
      desktop:
        "/images/projects/juliaocoelho.com.br/index/desktop-1440x3443@1x.avif",
    },
    mockup: { desktop: "laptop" },
  },

  "landing-page-covabra": {
    images: {
      desktop:
        "/images/projects/promocoes.covabra.com.br/50reaisdasorte/50reaisdasorte-desktop-1440x3181@1x.avif",
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "landing-corporativa-unic": {
    images: {
      desktop:
        "/images/projects/unic-corporativos.com.br/index/desktop-1437x3503@1x.avif",
    },
    mockup: { animation: "hover" },
  },

  "landing-animada-metlycs": {
    images: {
      desktop:
        "/images/projects/metlycs.com.br/index/desktop-1440x5412@2x.avif",
      mobile: {
        pages: [
          {
            src: "/images/projects/metlycs.com.br/index/mobile-420x8192@2x.avif",
            stops: [0.35],
          },
        ],
      },
      gallery: [
        {
          // The animated header.
          images: {
            desktop: {
              pages: [
                {
                  src: "/images/projects/metlycs.com.br/hero-poster.avif",
                  video: "/images/projects/metlycs.com.br/hero.mp4",
                },
              ],
            },
          },
          mockup: { desktop: "monitor", animation: "autoplay" },
          wide: true,
        },
      ],
    },
    mockup: { desktop: "monitor", animation: "hover" },
  },

  "site-institucional-dvl": {
    images: {
      desktop: {
        pages: [
          { src: shot(DVL, "desktop"), click: { x: 0.57, y: 0.572 } },
          { src: shot(DVL, "desktop", "constelacao-sistemica"), stops: [0.5] },
        ],
      },
      mobile: {
        pages: [
          { src: shot(DVL, "mobile"), click: { x: 0.87, y: 0.012 } },
          { src: shot(DVL, "mobile", "constelacao-sistemica"), stops: [0.3] },
        ],
      },
      gallery: [galleryShowcase(DVL, "constelacao-sistemica")],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },

  "portal-de-franquias-dia": {
    images: {
      desktop: {
        pages: [
          {
            src: `/images/projects/${DIA}/index/desktop-1440x1871@2x.avif`,
            stops: [0.7],
            click: { x: 0.165, y: 0.073 },
          },
          {
            src: `/images/projects/${DIA}/rede-dia/desktop-1230x4431@1x.avif`,
            stops: [0.5],
          },
        ],
      },
      mobile: `/images/projects/${DIA}/index/mobile-420x3222@2x.avif`,
      gallery: [
        {
          images: {
            desktop: `/images/projects/${DIA}/rede-dia/desktop-1230x4431@1x.avif`,
          },
          mockup: { desktop: "laptop", animation: "hover" },
        },
        {
          images: {
            tablet: `/images/projects/${DIA}/index/tablet-820x2625@2x.avif`,
            mobile: `/images/projects/${DIA}/index/mobile-420x3222@2x.avif`,
          },
          mockup: { animation: "hover" },
        },
      ],
    },
    mockup: { desktop: "laptop", animation: "hover" },
  },
};
