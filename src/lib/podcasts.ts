// Latest episodes come from each show's RSS feed at build time. A feed that fails doesn't
// fail the build: the show's panel just renders without episodes.
import { XMLParser } from "fast-xml-parser";
import { SHOWS, type Show } from "../data/site";

export type Episode = {
  show: Show;
  title: string;
  date: Date;
  url: string;
  minutes: number;
  number?: number;
};

export type ShowWithEpisodes = Show & { image?: string; episodes: Episode[]; ok: boolean };

const arr = <T,>(x: T | T[] | undefined): T[] => (x == null ? [] : Array.isArray(x) ? x : [x]);
const seconds = (d: unknown) =>
  d == null ? 0 : String(d).split(":").map(Number).reduce((t, n) => t * 60 + n, 0);
const text = (x: unknown): string => (x && typeof x === "object" ? String((x as any)["#text"] ?? "") : String(x ?? ""));

async function load(show: Show): Promise<ShowWithEpisodes> {
  try {
    const res = await fetch(show.feed, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const doc = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@" }).parse(await res.text());
    const ch = doc.rss.channel;
    const episodes = arr<any>(ch.item)
      .map((it) => ({
        show,
        title: text(it.title),
        date: new Date(text(it.pubDate)),
        url: text(it.link) || show.site,
        minutes: Math.round(seconds(it["itunes:duration"]) / 60),
        number: it["itunes:episode"] ? Number(it["itunes:episode"]) : undefined,
      }))
      .filter((e) => e.title && !Number.isNaN(e.date.getTime()))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
    return { ...show, image: ch["itunes:image"]?.["@href"] ?? ch.image?.url, episodes, ok: true };
  } catch (e) {
    console.warn(`[podcasts] ${show.name}: feed unavailable (${e}); rendering without episodes`);
    return { ...show, episodes: [], ok: false };
  }
}

let cache: Promise<ShowWithEpisodes[]> | undefined;
export const getShows = () => (cache ??= Promise.all(SHOWS.map(load)));
