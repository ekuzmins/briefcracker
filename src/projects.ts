// Projects are stored as JSON files in /content/projects (edited through the
// admin panel at /admin). Each file becomes one project; the file name is its
// URL slug, e.g. content/projects/energy-vampires.json -> /projects/energy-vampires

export type GalleryItem = { image: string; alt?: string; label?: string };
export type VideoItem = { url: string; poster?: string; label?: string };
export type CreditItem = { label?: string; name: string };

/** One entry in the admin "Media" list. */
export type MediaEntry =
  | { type: "video"; label?: string; url?: string; poster?: string }
  | { type: "image"; label?: string; image?: string; alt?: string }
  | { type: "row"; label?: string; items?: MediaEntry[] };

/** Ready-to-show media item / block. */
export type MediaItem =
  | { kind: "video"; id: string; poster?: string; label?: string }
  | { kind: "image"; src: string; alt?: string; label?: string };
export type MediaBlock =
  | { kind: "single"; label?: string; item: MediaItem }
  | { kind: "row"; label?: string; items: MediaItem[] };

export type Project = {
  slug: string;
  title: string;
  pageTitle?: string;
  order?: number;
  draft?: boolean;
  cover?: string;
  coverAlt?: string;
  story?: string;
  /** One credit per line, e.g. "My role - Creative direction" (older projects: a list) */
  credits?: string | CreditItem[];
  media?: MediaEntry[];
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

/** Credit lines. Older projects (credit list, or role/client/agency fields) still work. */
export function projectCredits(project: Project): string[] {
  const tidy = (value?: string) => (value ?? "").replace(/\s+/g, " ").trim();
  if (typeof project.credits === "string") return lines(project.credits);
  const list = project.credits?.length
    ? project.credits
    : [
        { label: "My role", name: project.role ?? "" },
        { label: "Agency", name: project.agency ?? "" },
        { label: "Client", name: project.client ?? "" },
      ];
  return list
    .filter((credit) => tidy(credit?.name))
    .map((credit) => (tidy(credit.label) ? `${tidy(credit.label)} - ${tidy(credit.name)}` : tidy(credit.name)));
}

function toItem(entry: MediaEntry | undefined): MediaItem | null {
  if (!entry) return null;
  const label = entry.label?.trim() || undefined;
  if (entry.type === "video") {
    const id = youtubeId(entry.url);
    return id ? { kind: "video", id, poster: entry.poster || undefined, label } : null;
  }
  if (entry.type === "image") {
    return entry.image ? { kind: "image", src: entry.image, alt: entry.alt, label } : null;
  }
  return null;
}

/**
 * Media blocks in the order chosen in the admin. Empty or broken entries are
 * skipped. Older projects (separate videos + gallery lists) still work.
 */
export function projectMedia(project: Project): MediaBlock[] {
  const entries: MediaEntry[] = project.media?.length
    ? project.media
    : [
        ...projectVideos(project).map(
          (video): MediaEntry => ({
            type: "video",
            url: video.id,
            poster: video.poster,
            label: video.label,
          }),
        ),
        ...(project.gallery ?? []).map(
          (item): MediaEntry => ({ type: "image", image: item?.image, alt: item?.alt, label: item?.label }),
        ),
      ];

  const blocks: MediaBlock[] = [];
  for (const entry of entries) {
    if (entry?.type === "row") {
      const items = (entry.items ?? []).map(toItem).filter((item): item is MediaItem => item !== null);
      const label = entry.label?.trim() || undefined;
      if (items.length >= 2) blocks.push({ kind: "row", label, items: items.slice(0, 2) });
      else if (items.length === 1) blocks.push({ kind: "single", label: label ?? items[0].label, item: items[0] });
      continue;
    }
    const item = toItem(entry);
    if (item) blocks.push({ kind: "single", label: item.label, item });
  }
  return blocks;
}

/**
 * Light, web-sized version of an image uploaded through the admin
 * (made at publish time by scripts/optimize-images.mjs). Other images are left as they are.
 */
export function webImage(src?: string): string | undefined {
  if (!src) return src;
  if (!src.startsWith("/uploads/") || src.startsWith("/uploads/_web/")) return src;
  if (!/\.(png|jpe?g|webp)$/i.test(src)) return src;
  return encodeURI(`/uploads/_web/${src.slice("/uploads/".length)}.webp`);
}

/** If the light copy is missing (e.g. while developing), fall back to the original upload. */
export function fallbackToOriginal(original?: string) {
  return (event: { currentTarget: HTMLImageElement }) => {
    const image = event.currentTarget;
    if (!original || image.dataset.fallback === "1") return;
    image.dataset.fallback = "1";
    image.src = original;
  };
}
