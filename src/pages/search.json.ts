import { getPosts, pathOf, excerptHtml, htmlOf, toText, fmtDate } from "../lib/posts";

export async function GET() {
  const posts = await getPosts();
  const docs = posts.map((p) => ({
    title: p.data.title,
    url: pathOf(p),
    date: fmtDate(p.data.date),
    excerpt: toText(excerptHtml(p)),
    content: toText(htmlOf(p) ?? p.body ?? ""),
  }));
  return new Response(JSON.stringify(docs), { headers: { "Content-Type": "application/json" } });
}
