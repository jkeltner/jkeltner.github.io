import { getCollection, type CollectionEntry } from "astro:content";
import { PREVIEW } from "./env";

export type Post = CollectionEntry<"posts">;

const pad = (n: number) => String(n).padStart(2, "0");

/** Filename minus the date prefix, as Jekyll's :title. */
export const slugOf = (p: Post) => p.id.split("/").pop()!.replace(/^\d{4}-\d{2}-\d{2}-/, "");

/** Jekyll's URL date is the post's date in UTC (GitHub Pages builds in UTC). */
export function paramsOf(p: Post) {
  const d = p.data.date;
  return {
    year: String(d.getUTCFullYear()),
    month: pad(d.getUTCMonth() + 1),
    day: pad(d.getUTCDate()),
    slug: slugOf(p),
  };
}

export function pathOf(p: Post) {
  const { year, month, day, slug } = paramsOf(p);
  return `/${year}/${month}/${day}/${slug}.html`;
}

/** Published posts, newest first. A post is live once its date has passed and it isn't a draft. */
export async function getPosts(): Promise<Post[]> {
  const now = Date.now();
  const posts = await getCollection("posts", (p) => PREVIEW || (!p.data.draft && p.data.date.getTime() <= now));
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

const MORE = "<!--more-->";
// MDX can't hold HTML comments, so .mdx posts mark the excerpt with {/* more */}.
const MDX_MORE = /\{\/\*\s*more\s*\*\/\}/;

/** HTML of a plain-markdown post (null for .mdx, which renders through components). */
export const htmlOf = (p: Post): string | null => p.rendered?.html ?? null;

/** Jekyll's excerpt: everything before <!--more-->, or the whole post if there's no marker. */
export function excerptHtml(p: Post): string {
  const html = htmlOf(p);
  if (html != null) return html.includes(MORE) ? html.split(MORE)[0] : html;
  // .mdx: take the markdown before the marker, minus import lines.
  const md = (p.body ?? "").replace(/^import .*$/gm, "").trim();
  const before = MDX_MORE.test(md) ? md.split(MDX_MORE)[0] : md.split(/\n\s*\n/)[0];
  return before
    .split(/\n\s*\n/)
    .map((para) => `<p>${para.trim().replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`)
    .join("");
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
export const toText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e.startsWith("#") ? String.fromCodePoint(Number(e.slice(1))) : m))
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** One-paragraph teaser for lists: the first paragraph of the excerpt. */
export function teaser(p: Post, max = 260): string {
  const first = excerptHtml(p).split(/<\/p>|\n\s*\n/)[0];
  const t = toText(first);
  return t.length > max ? t.slice(0, t.lastIndexOf(" ", max)) + "…" : t;
}

export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) =>
  d.toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });

export const readingMinutes = (p: Post) => Math.max(1, Math.round((p.body ?? "").split(/\s+/).length / 230));
