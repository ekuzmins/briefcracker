// Projects are stored as JSON files in /content/projects (edited through the
// admin panel at /admin). Each file becomes one project; the file name is its
// URL slug, e.g. content/projects/energy-vampires.json -> /projects/energy-vampires

export type GalleryItem = { image: string; alt?: string; label?: string };
export type VideoItem = { url: string; poster?: string; label?: string };
export type CreditItem = { label?: string; name: string };

export type Project = {
  slug: string;
  title: string;
  pageTitle?: string;
  order?: number;
  draft?: boolean;
  cover?: string;
  coverAlt?: string;
  story?: string;
  credits?: CreditItem[];
  role?: string;
  client?: string;
  agency?: string;
  awards?: string;
  videos?: VideoItem[];
  /** Older single-video fields, still read if present */
  videoUrl?: string;
  videoPoster?: string;
  gallery?: GalleryItem[];
};

const files = import.meta.glob<Omit<Project, "slug">>("/content/projects/*.json", {
  eager: true,
  import: "default",
});

export const projects: Project[] = Object.entries(files)
  .map(([path, data]) => ({
    ...data,
    slug: path.split("/").pop()!.replace(/\.json$/, ""),
  }))
  .filter((project) => !project.draft)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title));

export function findProject(slug: string | undefined) {
  return projects.find((project) => project.slug === slug);
}

/** Accepts any normal YouTube link (watch, youtu.be, shorts, embed) or a bare ID. */
export function youtubeId(url: string | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([\w-]{11})/);
  return match ? match[1] : null;
}

/** Splits text on blank lines into paragraphs. */
export function paragraphs(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** All playable videos of a project (empty or broken links are skipped). */
export function projectVideos(project: Project): { id: string; poster?: string; label?: string }[] {
  const list: VideoItem[] = [...(project.videos ?? [])];
  if (project.videoUrl) list.unshift({ url: project.videoUrl, poster: project.videoPoster });
  return list
    .map((video) => ({
      id: youtubeId(video?.url) ?? "",
      poster: video?.poster || undefined,
      label: video?.label?.trim() || undefined,
    }))
    .filter((video) => video.id);
}

/** Non-empty lines of a multi-line text field (e.g. awards, one per line). */
export function lines(text?: string): string[] {
  return (text ?? "")
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Credits list; older projects with separate role/client/agency fields still work. */
export function projectCredits(project: Project): CreditItem[] {
  const tidy = (value?: string) => (value ?? "").replace(/\s+/g, " ").trim();
  const list = project.credits?.length
    ? project.credits
    : [
        { label: "My role", name: project.role ?? "" },
        { label: "Agency", name: project.agency ?? "" },
        { label: "Client", name: project.client ?? "" },
      ];
  return list
    .map((credit) => ({ label: tidy(credit?.label), name: tidy(credit?.name) }))
    .filter((credit) => credit.name);
}
