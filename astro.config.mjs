import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://jeffkeltner.com",
  trailingSlash: "ignore",
  // "preserve" keeps the Jekyll URL shapes: [slug].astro → /2026/11/11/slug.html,
  // about/index.astro → /about/.
  build: { format: "preserve" },
  integrations: [mdx(), sitemap()],
});
