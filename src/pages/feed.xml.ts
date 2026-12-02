// Atom feed shaped like jekyll-feed's, which Buttondown reads to send each new essay.
// Entry <id>s must stay exactly as Jekyll made them (the post URL without ".html"), or
// Buttondown may treat old essays as new and email them again.
import { SITE } from "../data/site";
import { getPosts, pathOf, htmlOf, excerptHtml, toText } from "../lib/posts";

const LIMIT = 10;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
// jekyll-feed prints times with an explicit +00:00 offset.
const iso = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "+00:00");

export async function GET() {
  const posts = (await getPosts()).slice(0, LIMIT);
  const updated = new Date();
  const entries = posts.map((p) => {
    const url = SITE.url + pathOf(p);
    const id = url.replace(/\.html$/, "");
    // .mdx posts render through components; the feed gets their excerpt and a link instead.
    const html = htmlOf(p) ?? `${excerptHtml(p)}<p><a href="${url}">Read the full essay, with its charts, on jeffkeltner.com.</a></p>`;
    return `<entry><title type="html">${esc(p.data.title)}</title><link href="${url}" rel="alternate" type="text/html" title="${esc(p.data.title)}" /><published>${iso(p.data.date)}</published><updated>${iso(p.data.date)}</updated><id>${id}</id><content type="html" xml:base="${url}">${cdata(html)}</content><author><name>${SITE.title}</name></author><summary type="html">${cdata(toText(excerptHtml(p)))}</summary></entry>`;
  });
  const xml = `<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom" ><generator uri="https://astro.build/">Astro</generator><link href="${SITE.url}/feed.xml" rel="self" type="application/atom+xml" /><link href="${SITE.url}/" rel="alternate" type="text/html" /><updated>${iso(updated)}</updated><id>${SITE.url}/feed.xml</id><title type="html">${SITE.title}</title><subtitle>${esc(SITE.description)}\n</subtitle><author><name>${SITE.title}</name></author>${entries.join("")}</feed>`;
  return new Response(xml, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
