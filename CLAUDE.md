# Jeff Keltner's site

jeffkeltner.com: a static site built with **Astro** and deployed to GitHub Pages by GitHub Actions.

## Build & serve

```bash
npm install
npm run dev          # http://localhost:4321, shows drafts and future posts
npm run build        # production build into dist/ (what deploys)
npm run check-urls   # after a build: every live URL and feed id still exists
```

Node 22.12+.

## Where things live

- `_posts/` — essays, named `YYYY-MM-DD-slug.md` (or `.mdx` for posts with charts or components)
- `src/data/site.ts` — homepage content: intro, podcasts, social links
- `src/pages/` — homepage, post route (`[year]/[month]/[day]/[slug].astro`), archive, about, search, feed
- `src/components/Chart.astro` — build-time SVG charts for `.mdx` posts
- `src/styles/global.css` — design tokens and essay typography
- `public/` — served as is (`assets/images/`, `CNAME`)

## Posts

Front matter:

```yaml
---
layout: post            # .md only; leave it out of .mdx (Astro reads it as a file to import)
title: "Title"
date: 2026-10-21 10:00:00 -0700   # PDT is -0700, PST is -0800
draft: true             # optional: preview only, never built for the live site
description: "..."      # optional: social/search summary (default: first paragraph)
---
```

- Excerpt marker after the first paragraph: `<!--more-->` in `.md`, `{/* more */}` in `.mdx` (MDX can't hold HTML comments).
- URL: `https://jeffkeltner.com/YYYY/MM/DD/<slug>.html`, dated in UTC. Keep publish times before 5 pm Pacific so it matches the filename date.
- Charts: in an `.mdx` post, `import Chart from "../src/components/Chart.astro";` then `<Chart type="bar" title="..." source="..." data={[{ x: "2018", y: 30 }]} />`.

## Feed and email

`/feed.xml` is an Atom feed shaped like jekyll-feed's. Buttondown emails each new entry. Entry `<id>`s are the post URL without `.html`, exactly as Jekyll made them: don't change that format, or Buttondown may re-send old essays.

## Deployment

Push to `main`. `.github/workflows/site.yml` builds and deploys. It also runs daily and after each show's release day, so new podcast episodes reach the homepage (episodes come from the shows' RSS feeds at build time; a feed that fails leaves its panel without episodes instead of failing the build).

### Scheduling a post

Commit the post to `main` with a future `date` (full timestamp and offset). Builds leave it out until its time passes. **Publish scheduled posts** (`.github/workflows/publish-scheduled.yml`) runs `script/publish-due-posts`: when a post's time has passed in the last 72 hours and its URL isn't live, it starts `site.yml` and waits for the URL to return 200. GitHub runs that schedule late or skips it, so a post can go live late; the wide window means it still goes live. Manual run: Actions → Publish scheduled posts → Run workflow (`dry_run` to report, `force` to rebuild now), or `gh workflow run site.yml`.
