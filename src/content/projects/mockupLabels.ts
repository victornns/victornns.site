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
