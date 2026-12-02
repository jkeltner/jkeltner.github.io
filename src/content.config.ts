import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Curly quotes and dashes in titles, as Jekyll's smartify filter did.
const smartify = (s: string) =>
  s
    .replace(/---/g, "\u2014")
    .replace(/--/g, "\u2013")
    .replace(/\.\.\./g, "\u2026")
    .replace(/(^|[\s([{\u201c-])'/g, "$1\u2018")
    .replace(/'/g, "\u2019")
    .replace(/(^|[\s([{\u2018-])"/g, "$1\u201c")
    .replace(/"/g, "\u201d");

// Posts stay in _posts/ with Jekyll's YYYY-MM-DD-slug.md names, so the publishing
// workflow doesn't change. .mdx posts can import components (charts, embeds).
const posts = defineCollection({
  loader: glob({
    base: "./_posts",
    pattern: "**/*.{md,mdx}",
    generateId: ({ entry }) => entry.replace(/\.(md|mdx)$/, ""),
  }),
  schema: z.object({
    title: z.string().transform(smartify),
    date: z.coerce.date(),
    layout: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { posts };
