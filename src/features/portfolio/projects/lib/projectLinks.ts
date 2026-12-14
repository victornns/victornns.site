import type { Project } from "@/content/projects";

export type ProjectActionLinks = {
  /** The link the main "view project" action opens, as resolved by `getPrimaryProjectUrl`. */
  primaryUrl: string | null;
  officialUrl?: string;
  previewUrl?: string;
  repositoryUrl?: string;
  /** Whether the preview deserves its own action, i.e. it isn't already the primary link. */
  showPreviewAction: boolean;
};

/** The project's public address: the official site while it's live, otherwise the preview, otherwise the repository; `null` when it has none. */
export function getPrimaryProjectUrl(project: Project): string | null {
  const officialLink = project.links?.official;

  if (officialLink && !officialLink.expired) {
    return officialLink.url;
  }

  return project.links?.preview?.url ?? project.links?.repository?.url ?? null;
}

export function getProjectActionLinks(project: Project): ProjectActionLinks {
  const primaryUrl = getPrimaryProjectUrl(project);
  const previewUrl = project.links?.preview?.url;

  return {
    primaryUrl,
    officialUrl: project.links?.official?.url,
    previewUrl,
    repositoryUrl: project.links?.repository?.url,
    showPreviewAction: Boolean(previewUrl && previewUrl !== primaryUrl),
  };
}
