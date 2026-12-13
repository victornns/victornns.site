import type { Locale } from "@/i18n/config";

export type MockupMotionLabels = {
  /** Pauses a mockup's animated screens. */
  pause: string;
  /** Resumes them. */
  play: string;
};

// Kept apart from the rest of the projects content so client components can
// import it without bundling every project.
export const mockupMotionLabels: Record<Locale, MockupMotionLabels> = {
  pt: { pause: "Pausar animação", play: "Reproduzir animação" },
  en: { pause: "Pause animation", play: "Play animation" },
};

export type MailClientLabels = {
  appName: string;
  search: string;
  compose: string;
  inbox: string;
  starred: string;
  sent: string;
  drafts: string;
  spam: string;
  /** Shown under the sender's name. */
  recipient: string;
};

export const mailClientLabels: Record<Locale, MailClientLabels> = {
  pt: {
    appName: "Correio",
    search: "Pesquisar e-mail",
    compose: "Escrever",
    inbox: "Caixa de entrada",
    starred: "Com estrela",
    sent: "Enviados",
    drafts: "Rascunhos",
    spam: "Spam",
    recipient: "para mim",
  },
  en: {
    appName: "Mail",
    search: "Search mail",
    compose: "Compose",
    inbox: "Inbox",
    starred: "Starred",
    sent: "Sent",
    drafts: "Drafts",
    spam: "Spam",
    recipient: "to me",
  },
};
