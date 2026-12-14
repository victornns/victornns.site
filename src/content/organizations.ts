export type OrganizationType = {
  id: string;
  name: {
    full: string;
    display: string;
  };
  link: string;
};

export const organizations = [
  {
    id: "almapbbdo-agency",
    name: {
      full: "AlmapBBDO",
      display: "AlmapBBDO",
    },
    link: "https://www.almapbbdo.com.br/",
  },
  {
    id: "one-bra-agency",
    name: {
      full: "Bespoke One.bra (Leo Burnett)",
      display: "Bespoke One.bra",
    },
    link: "https://onebra.ag/",
  },
  {
    id: "aza8-agency",
    name: {
      full: "Aza8 Agência Criativa 360",
      display: "Agência Aza8",
    },
    link: "https://www.aza8.com.br/",
  },
  {
    id: "ministerio-publico-sp",
    name: {
      full: "Ministério Público do Estado de São Paulo",
      display: "Ministério Público SP",
    },
    link: "https://www.mpsp.mp.br/",
  },
  {
    id: "banco-digimais",
    name: {
      full: "Banco Digimais",
      display: "Banco Digimais",
    },
    link: "https://www.bancodigimais.com.br/",
  },
  {
    id: "one-digital-agency",
    name: {
      full: "Agência One Digital",
      display: "Agência One Digital",
    },
    link: "https://www.one.com.br/",
  },
  {
    id: "cave-digital-agency",
    name: {
      full: "Agência Cave Digital",
      display: "Agência Cave Digital",
    },
    link: "https://www.cavedigital.com",
  },
  {
    id: "profit-e-agency",
    name: {
      full: "Agência Profit-e E-commerce Solutions",
      display: "Agência Profit-e",
    },
    link: "https://www.profite.com.br/",
  },
  {
    id: "l4u-agency",
    name: {
      full: "Agência L4U - Loading For You",
      display: "Agência L4U",
    },
    link: "https://www.l4u.com.br/",
  },
  {
    id: "impacta-tecnologia",
    name: {
      full: "Faculdade Impacta de Tecnologia (FIT)",
      display: "Faculdade Impacta de Tecnologia (FIT)",
    },
    link: "https://www.impacta.edu.br/",
  },
  {
    id: "sao-judas-tadeu",
    name: {
      full: "Universidade São Judas Tadeu (USJT)",
      display: "Universidade São Judas Tadeu (USJT)",
    },
    link: "https://www.usjt.br/",
  },
] as const satisfies readonly OrganizationType[];

export type Organization = (typeof organizations)[number];
export type OrganizationId = Organization["id"];

export const organizationsById = Object.fromEntries(
  organizations.map((org) => [org.id, org]),
) as Record<OrganizationId, Organization>;
