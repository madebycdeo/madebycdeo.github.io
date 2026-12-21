# AGENTS.md

This repository is a static GitHub Pages blog. Jekyll builds the site from Markdown, Liquid templates, and shared HTML, CSS, and JavaScript. GitHub Actions deploys the static output in `_site/`.

## Repository Map

- `index.html`: Homepage with post listing, search, month filtering and pagination. State lives in the URL as `q` (search), `page` and `month=YYYY-MM`. Keep the `q` name stable — older shared links depend on it.
- `view.html`: Legacy redirect shim — forwards old `view.html?post=YYYY/slug.md` links to `/p/<slug>.html`.
- `_site/p/`: Generated static post pages. Change their source Markdown or `_layouts/post.html`.
- `about.html`: About page.
- `404.html`: Not-found page. **Must use root-absolute asset paths.** GitHub Pages serves it for any missing URL, so a relative `style.css` resolves against the *requested* path (e.g. `/p/style.css` for `/p/typo.html`) and the page renders unstyled.
- `robots.txt`: Static-site plumbing.
- `style.css`: Shared styles plus the design-token layer. Tokens are declared in `:root` (dark, the default) and overridden **once** in `:root.light-mode`; that is the only light palette, so don't add a second copy inside a media query. Muted text goes through `--text-muted` and ink washes through `rgba(var(--accent-rgb), a)` so both follow the theme — don't reintroduce raw `#888`/`#999`/`#aaa`/`#555` or `rgba(255, 215, 0, …)`. Prose is capped at `--content-width` (~68ch); `--page-width` is the outer shell limit for list/grid layouts.
- `layout.js`: Shared layout module — builds the shared header (brand and nav) and site footer from `[data-layout-rail]` / `[data-layout-footer]` mount points. Active nav comes from `<body data-page="...">`. Load it before `monthly-heatmap.js` and `theme-toggle.js`.
- `theme-toggle.js`, `monthly-heatmap.js`: Client-side behavior (`monthly-heatmap.js` also defines the shared `window.PostsIndex` posts.json loader, which caches to `sessionStorage` and exposes a synchronous `cached()` so pages can paint instantly before the network result lands). Heatmap cells for months that have posts are links to `/index.html?month=YYYY-MM`; empty months stay inert `<div>`s so the grid isn't a wall of dead links.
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

## Local Commands

- Install dependencies with `bundle install` on Ruby 4.0.
- Build with `bundle exec jekyll build --strict_front_matter`.
- Check the generated site with `python3 script/check_site.py _site`.
- Preview with `bundle exec jekyll serve` and open http://localhost:4000.

## Decide on a sketch for every new post

Whenever Chinmay shares a new post, read the full piece and decide whether a small drawing adds something specific. Look for a memorable object, scene or visual joke that a reader would recognize after reading. Keep sketches occasional. Skip generic metaphors, decorative filler and repeats. If nothing fits, publish the text alone. Mention the decision and why in the handoff.

When a drawing is warranted, create it as part of the post without waiting for another prompt. Use the espresso cup in `ink/2026-12-08-dialing-in-my-espresso-machine.svg` as the reference. Draw a simple silhouette with uneven pen strokes, sparse hatching and ample space. Save a standalone transparent SVG with a tight viewBox, no scripts, fonts or external references, at `ink/<post filename without .md>.svg` including the date. The site automatically finds it and uses its alpha mask in blue ink. No front matter change, generated file edit or Ghostbrush dependency is needed.

Build and check the actual post and its archive entry in both themes at desktop and phone widths. Check the sketch reads at thumbnail size and long titles wrap. Keep it decorative and leave the writing intact. Include the SVG in the same commit as the post.

## Change Rules For Agents

- Keep pages static; do not introduce frameworks or build tooling unless explicitly requested.
- Prefer minimal, targeted edits that match existing code style.
- Edit source files and rebuild to update generated artifacts under `_site/`.
- If editing post metadata logic, verify the build still handles nested `_posts/YYYY/` paths.
- The post template is `_layouts/post.html`; the rail/footer markup lives only in `layout.js`. Don't reintroduce that markup into individual pages.
- Keep new pages' root-absolute links consistent (they must resolve from `/p/` too).
- The head theme snippet and `theme-toggle.js` must each leave **exactly one** of `.light-mode` / `.dark-mode` on `<html>`. That invariant is what lets the light palette be declared exactly once in CSS. Four hand-maintained pages carry the head snippet — `index`, `about`, `404`, and `view` — plus the snippet in `_layouts/post.html` for generated post pages. Keep their behavior consistent.
- Display type is Fraunces and body copy is Roboto, both from **one** combined Google Fonts request. Fraunces is scoped to brand/headings/titles through `--font-handwriting` (a historical name for the display slot) — don't point it at nav pills or body copy.
- When modifying UI pages, verify desktop + mobile behavior and ensure links still resolve from site root.

## Build and Verification

- Order posts by publication date descending and filename ascending for ties. Keep filename-derived URLs stable even when the front matter date differs.
- Keep host paths and build timestamps out of generated output. Escape titles and excerpts in HTML, XML, and script contexts.
- Build and run `python3 script/check_site.py _site`. Check that any changed root-relative links and assets resolve and preview affected pages locally.
- For JavaScript changes, check syntax for each edited script, including inline scripts.
