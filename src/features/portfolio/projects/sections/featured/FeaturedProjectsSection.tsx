import { getContent } from "@/content";
import { FeaturedProjectsCarousel } from "@/features/portfolio/projects/sections/featured/FeaturedProjectsCarousel";
import type { Locale } from "@/i18n/config";

type FeaturedProjectsSectionProps = {
  locale: Locale;
};

export function FeaturedProjectsSection({
  locale,
}: FeaturedProjectsSectionProps) {
  const { projects } = getContent(locale);

  if (projects.featuredItems.length === 0) return null;

  return (
    <FeaturedProjectsCarousel
      locale={locale}
      projects={projects.featuredItems}
      labels={projects.featured}
      categoryLabels={projects.categoryLabels}
    />
  );
}
