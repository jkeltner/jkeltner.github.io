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

Push to `main`. `.github/workflows/site.yml` builds and deploys.

### New podcast episodes

Episodes come from the shows' RSS feeds (`feed:` in `src/data/site.ts`) at build time, so a new episode reaches the homepage only when the site rebuilds. A feed that fails leaves its panel without episodes instead of failing the build. Nothing needs running by hand: every 15 minutes, `script/publish-due-posts` (the scheduled-post check below) takes each show's newest episode from the last 72 hours (`script/latest-episodes.py`). If the live homepage doesn't link to it yet, it starts `site.yml`, so an episode shows up within about 15 minutes of release. `site.yml`'s own daily and release-day crons are a backup; GitHub runs them hours late.

### Scheduling a post

Commit the post to `main` with a future `date` (full timestamp and offset). Builds leave it out until its time passes. **Publish scheduled posts** (`.github/workflows/publish-scheduled.yml`) runs `script/publish-due-posts`: when a post's time has passed in the last 72 hours and its URL isn't live (or a new episode isn't on the homepage), it starts `site.yml` and waits for the URL to return 200. Manual run: Actions → Publish scheduled posts → Run workflow (`dry_run` to report, `force` to rebuild now), or `gh workflow run site.yml`.

What starts that workflow:

- **Main trigger: the Mac mini.** A launchd agent (`com.jkeltner.jeffkeltner-site.publish-trigger`) runs `script/launchd/trigger-publish` at :01, :16, :31 and :46. All it does is `gh workflow run publish-scheduled.yml`; the publishing logic stays in the repo. So a post scheduled for 10:00 is live by about 10:05.
- **Backup: the workflow's own `*/15` cron.** GitHub runs it late or skips it (2–4 runs a day in late 2026), so without the mini a post can go live hours late. The 72-hour window means it still goes live.

The agent runs the trigger script from this clone at `~/Code/jeffkeltner-site`; if the clone moves, run the installer again.

```bash
script/launchd/install               # install or update the agent (needs gh, logged in)
script/launchd/install --uninstall   # remove it
launchctl kickstart gui/$(id -u)/com.jkeltner.jeffkeltner-site.publish-trigger   # run it now
DRY_RUN=true script/launchd/trigger-publish   # start the workflow in dry-run mode
tail ~/Library/Logs/jeffkeltner-site/publish-trigger.log
```

Every attempt adds an `OK` line (with the run URL) or a `FAIL` line with gh's error (not logged in, no network, timeout) to that log. Nothing alerts on a FAIL. If a post goes live late, check this log first.
