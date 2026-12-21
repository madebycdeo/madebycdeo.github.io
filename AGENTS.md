# AGENTS.md

This repository is a static GitHub Pages blog. Jekyll builds the site from Markdown, Liquid templates, and shared HTML, CSS, and JavaScript. GitHub Actions deploys the static output in `_site/`.

## Repository Map

- `index.html` keeps the latest opening paragraph and monthly contents together. At 900px and wider, the calendar, About and search sit in the side rail. Below 900px, Search and About move to the header and the expanded calendar and introduction follow pagination. Preserve `q`, `page`, `month=YYYY-MM` and the `#search` entry point.
- `view.html`: Legacy redirect shim — forwards old `view.html?post=YYYY/slug.md` links to `/p/<slug>.html`.
- `_site/p/`: Generated static post pages. Change their source Markdown or `_layouts/post.html`.
- `about.html`: About page.
- `404.html`: Not-found page. **Must use root-absolute asset paths.** GitHub Pages serves it for any missing URL, so a relative `style.css` resolves against the *requested* path (e.g. `/p/style.css` for `/p/typo.html`) and the page renders unstyled.
- `robots.txt`: Static-site plumbing.
- `style.css`: Shared styles plus the design-token layer. Tokens are declared in `:root` (dark, the default) and overridden **once** in `:root.light-mode`; that is the only light palette, so don't add a second copy inside a media query. Muted text goes through `--text-muted` and ink washes through `rgba(var(--accent-rgb), a)` so both follow the theme — don't reintroduce raw `#888`/`#999`/`#aaa`/`#555` or `rgba(255, 215, 0, …)`. Prose is capped at `--content-width` (~68ch); `--page-width` is the outer shell limit for list/grid layouts.
- `layout.js`: Shared layout module — builds the binder clip header and site footer with navigation on internal pages from `[data-layout-rail]` / `[data-layout-footer]` mount points. Footer navigation depends on `<body data-page="...">`. Load it before `monthly-heatmap.js`.
- `monthly-heatmap.js`: Client-side behavior (`monthly-heatmap.js` also defines the shared `window.PostsIndex` posts.json loader, which caches to `sessionStorage` and exposes a synchronous `cached()` so pages can paint instantly before the network result lands). Heatmap cells for months that have posts are links to `/index.html?month=YYYY-MM`; empty months stay inert `<div>`s so the grid isn't a wall of dead links.
- `_posts/YYYY/`: Source Markdown posts.
- `posts.json`, `feed.xml`, `sitemap.xml`: Liquid templates for the archive index, Atom feed, and sitemap.
- `_plugins/post_metadata.rb`: Validates posts and supplies shared metadata and related posts to Liquid.
- `.github/workflows/pages.yml`: Builds and checks Jekyll output on PRs and publishes `main` through GitHub Pages.

## Post Format Requirements

New markdown posts should use:

1. Path: `_posts/YYYY/YYYY-MM-DD-title-slug.md`
2. Front matter:

```yaml
---
title: Your Post Title
date: YYYY-MM-DD
---
```

3. Body content in Markdown below front matter.

Notes:
- The Jekyll build fails when a post has an invalid or missing title or date.
- A post's public URL is derived from its filename: `_posts/2026/2026-09-28-my-slug.md` → `/p/2026-09-28-my-slug.html`.
- **The filename is the URL**, so the build requires slug-safe names (lowercase, hyphen-separated, no spaces). A stray ` copy` suffix once shipped a post at a URL containing a space; rename the file instead of working around it.
- `title` may be quoted; YAML supports quoted titles containing `:` or `#`.

## Links and identity

- Chinmay’s GitHub handle is `madebycdeo`. Use `https://github.com/madebycdeo` for his profile and the site URL in `_config.yml` for absolute publishing URLs.
- Link between posts with `/p/<dated-filename-stem>.html`. Verify the target in `posts.json` and the built site. Keep `view.html` working for incoming links and use direct paths in new writing.
- Check the public destination before changing a GitHub repository link. If the project has no working public URL, keep its name as plain text and flag the missing link in the handoff.

## Local Commands

- Install dependencies with `bundle install` on Ruby 4.0.
- Build with `bundle exec jekyll build --strict_front_matter`.
- Check the generated site with `python3 script/check_site.py _site`.
- Preview with `bundle exec jekyll serve` and open http://localhost:4000.

## Decide on a sketch for every new post

Read the full piece before publishing. Make the illustration decision yourself and briefly explain it in the handoff. Most entries should remain text only. There is no target number, rotation or need to fill gaps in the archive.

1. **Find the detail.** Identify a particular sentence, observation or joke that would be rewarding to recognize on a second visit. If the same sketch would work for any post with that title, keep looking. Product portraits, logos, plot spoilers and generic symbols rarely add anything. A detail like the monitor’s three buttons can carry the whole argument.
2. **Match the tone.** In *Samay’s dreams*, the open dishwasher comes from the first wish. A dream cloud would miss the joke. In *Growing pains*, one tiny garment conveys the loss better than a diagram of sizes. Check nearby entries and the binder clip in the header for repetition. Leave the post unillustrated if the connection feels forced.
3. **Draw it when warranted.** Create the sketch alongside the post without another prompt. Use the [espresso cup](ink/2026-12-08-dialing-in-my-espresso-machine.svg) as the pen reference. Give one subject a clear outline, slight irregularities, open space and a few purposeful strokes. Avoid polishing it into a UI icon. Keep the writing intact.
4. **Pair by filename.** Save a transparent, standalone SVG at `ink/<dated Markdown basename>.svg`. Use a tight viewBox, rounded strokes and no background, scripts, fonts or external assets. CSS colours the alpha mask. No front matter edits, generated files or Ghostbrush dependency are needed. Include the sketch in the same commit as its post.
5. **Inspect at reading size.** Rebuild and check the archive row and title in both themes on desktop and phone. Check the homepage opening if featured. Look at the 51 × 45 px mobile thumbnail first, then the larger title drawing. Simplify any detail that clogs up, check long titles and compare with the surrounding plain entries.

## Change Rules For Agents

- Keep pages static; do not introduce frameworks or build tooling unless explicitly requested.
- Prefer minimal, targeted edits that match existing code style.
- Edit source files and rebuild to update generated artifacts under `_site/`.
- If editing post metadata logic, verify the build still handles nested `_posts/YYYY/` paths.
- The post template is `_layouts/post.html`; the shared header and footer live in `layout.js` and the archive rail lives in `index.html`. Don't reintroduce that markup into individual pages.
- Keep new pages' root-absolute links consistent (they must resolve from `/p/` too).
- Include `_includes/theme.html` in the head before the stylesheet on every page, including redirects and 404. It follows the system appearance on load and on change. Keep exactly one of `.light-mode` and `.dark-mode` on `<html>`. Preserve the single light palette and avoid site-specific overrides.
- Display type is Fraunces and body copy is Roboto, both from **one** combined Google Fonts request. Fraunces is scoped to brand/headings/titles through `--font-handwriting` (a historical name for the display slot) — don't point it at nav pills or body copy.
- When modifying UI pages, verify desktop + mobile behavior and ensure links still resolve from site root.

## Build and Verification

- Order posts by publication date descending and filename ascending for ties. Keep filename-derived URLs stable even when the front matter date differs.
- Keep host paths and build timestamps out of generated output. Escape titles and excerpts in HTML, XML, and script contexts.
- Build and run `python3 script/check_site.py _site`. Check that any changed root-relative links and assets resolve and preview affected pages locally.
- For JavaScript changes, check syntax for each edited script, including inline scripts.
