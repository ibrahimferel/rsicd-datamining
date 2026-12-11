import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  status: string;
  cover: string;
  coverLabel?: string;
  points?: string[];
  tag: string;
  order: number;
  featured?: boolean;
  minutes: number;
};

export type Heading = { id: string; text: string };

/** Ubah judul menjadi id anchor, misalnya "S1. Augmentasi" -> "s1-augmentasi". */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function readingMinutes(content: string) {
  const words = content
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  // Tiap komponen interaktif kira-kira butuh satu menit untuk dicoba.
  const widgets = (content.match(/<(AugmentationMatrix|FinetuneChart|TextPrepExplorer|TextModelBars|CaptionSourceBars|EnsembleCV|WeightSlider|PipelineVersions|MaskingDemo|ScenarioCarousel)\b/g) ?? []).length;
  return Math.max(2, Math.round(words / 200 + widgets));
}

function load(file: string) {
  const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
  const slug = file.replace(/\.mdx$/, "");
  const meta = { slug, ...(data as Omit<PostMeta, "slug" | "minutes">), minutes: readingMinutes(content) };
  return { meta, content };
}

/** Semua tulisan, urut sesuai urutan baca (order). */
export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => load(f).meta)
    .sort((a, b) => a.order - b.order);
}

export function getPost(slug: string) {
  const file = `${slug}.mdx`;
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(path.join(DIR, file))) return null;
  const { meta, content } = load(file);
  const headings: Heading[] = [...content.matchAll(/^## (.+)$/gm)].map((m) => ({
    id: slugify(m[1]),
    text: m[1].trim(),
  }));
  const posts = getPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    meta,
    content,
    headings,
    index: i,
    total: posts.length,
    prev: i > 0 ? posts[i - 1] : null,
    next: i < posts.length - 1 ? posts[i + 1] : null,
  };
}

export const fmtDate = (d: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d));

/** Warna label tiap kategori tulisan. */
export const TAG_STYLE: Record<string, string> = {
  Ringkasan: "bg-accent-soft text-accent-strong",
  Data: "bg-sky/10 text-sky",
  Skenario: "bg-violet/10 text-violet",
  Hasil: "bg-warm/10 text-warm",
};
