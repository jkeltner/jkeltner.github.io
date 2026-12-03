# Jeff Keltner's Blog

Personal blog hosted on GitHub Pages using Jekyll.

## Build & Serve

```bash
script/server          # wrapper script
bundle exec jekyll serve  # direct command
```

Site available at `http://localhost:4000` after building.

## Theme

- **Minima 3.0** via `remote_theme: jekyll/minima`
- Skin: `classic` (light)
- Customization hooks:
  - `_sass/minima/custom-variables.scss` — override Minima variables (fonts, colors, widths)
  - `_sass/minima/custom-styles.scss` — custom CSS rules
  - `_includes/custom-head.html` — inject into `<head>` (e.g., Google Fonts)

## Key Directories

- `_posts/` — blog posts, named `YYYY-MM-DD-title.md`
- `_includes/` — HTML partials (overrides theme defaults)
- `_sass/minima/` — SCSS customization files
- `assets/images/` — static images (headshot, etc.)

## Deployment

Push to `main` branch. GitHub Pages builds and deploys automatically.

### Scheduling a post

Commit the post to `main` ahead of time with a full timestamp and offset in its front matter:

```yaml
date: 2026-10-21 10:00:00 -0700   # PDT is -0700, PST is -0800
```

Jekyll hides it (`future: false`) until a build runs after that time. The **Publish scheduled posts** workflow (`.github/workflows/publish-scheduled.yml`, every 15 min) runs `script/publish-due-posts`: when a post's time has passed in the last 72 hours and its URL isn't live (GitHub runs the 15-minute schedule late or skips it, so the window is wide), it requests a Pages build and waits for `https://jeffkeltner.com/YYYY/MM/DD/<slug>.html` to return 200. A failed run means a scheduled post did not go live. Keep publish times before 5 pm Pacific so the URL date (computed in UTC) matches the filename date. Manual run: Actions → Publish scheduled posts → Run workflow (`dry_run` to just report, `force` to rebuild now).

## Config

`_config.yml` — site title, author info, social links, theme settings, plugins (jekyll-feed, jekyll-seo-tag).
