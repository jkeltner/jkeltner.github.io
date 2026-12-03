// The Jekyll site served /sitemap.xml, and search engines still ask for it.
// Serve a sitemap index there that points at the one @astrojs/sitemap writes.
import { SITE } from "../data/site";

export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE.url}/sitemap-0.xml</loc></sitemap>
</sitemapindex>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
