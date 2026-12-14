import { aboutContent } from "@/content/about";
import { commonContent } from "@/content/common";
import { contactsContent, locationContent } from "@/content/contacts";
import { educationContent } from "@/content/education";
import {
  experiencesContent,
  type ExperiencesContent,
} from "@/content/experiences";
import { languagesContent } from "@/content/languages";
import { projectsContent } from "@/content/projects";
import { resumeContent } from "@/content/resume";
import { techStackContent } from "@/content/techStack";
import type { Locale } from "@/i18n/config";

function getVisibleExperiences(locale: Locale): ExperiencesContent {
  const experiences = experiencesContent[locale];

  return {
    ...experiences,
    items: experiences.items.filter(({ visible = true }) => visible),
  };
}

export function getContent(locale: Locale) {
  return {
    common: commonContent[locale],
    about: aboutContent[locale],
    contacts: contactsContent[locale],
    location: locationContent[locale],
    experiences: getVisibleExperiences(locale),
    education: educationContent[locale],
    languages: languagesContent[locale],
    projects: projectsContent[locale],
    resume: resumeContent[locale],
    techStack: techStackContent[locale],
  };
}
