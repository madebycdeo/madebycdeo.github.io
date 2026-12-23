# madebycdeo.github.io

[Chinmay Deo’s blog](https://madebycdeo.github.io/) runs on Jekyll and GitHub Pages under [@madebycdeo](https://github.com/madebycdeo). The homepage opens with the latest post’s first paragraph, followed by earlier writing grouped by month.

On desktop, the calendar, introduction and search sit beside the writing. On phones, Search and About are in the header. The full calendar and introduction follow the post list. Every page follows the reader’s system appearance.

## Write a post

Add a Markdown file at `_posts/YYYY/YYYY-MM-DD-title-slug.md` with a lowercase, hyphenated filename.

```yaml
---
title: Your Post Title
date: YYYY-MM-DD
---
```

The filename determines the public URL, such as `/p/YYYY-MM-DD-title-slug.html`. The front matter date determines publication order. Keep filenames stable for published posts. Old `view.html?post=YYYY/slug.md` links still redirect to the corresponding HTML page.

Interactive charts are retired. Existing chart data is displayed as fenced code.

## Marginalia

Wrap a paragraph in an annotated block and add a dated note after it. Keep the blank lines around the paragraph. Notes sit in the right margin on wide screens and follow the paragraph inline on smaller ones. The archive excerpt and reading time use the original prose.

```md
<div class="annotated" markdown="1">

The original paragraph goes here.

<aside class="margin-note" markdown="span">
<time datetime="2026-12-21">Dec 21, 2026</time>
Turns out you can take the moat with you. [Beep](/p/2026-12-21-beep.html).
</aside>
</div>
```

## Side projects

Edit [the project list](_data/projects.yml) to update both the homepage shelf and the full Side projects page. Each project links to its story and uses that post’s ink sketch. Use `short` for a one-word caption when the full name is longer. Projects fill each shelf from left to right in groups of four. The homepage shows the first eight. The full page shows all shelves, paired on wide screens.

## Link to earlier writing

Use a path starting at the site root so links work from any post and stay independent of the GitHub handle. For example, `[AI for building software](/p/2026-01-22-ai-for-building-distribution.html)` points to the published page even though the title differs from the filename.

To share a filtered archive, copy the address after searching or choosing a month. The URL preserves the query (`q`), month (`month=YYYY-MM`) and page (`page`).

## Occasional ink sketches

Most posts stand on their own. Sometimes a detail sticks with you. Samay wants to climb into the dishwasher. A six-week-old has already outgrown his clothes. Those are good reasons to pick up a pen.

<img src="ink/2026-10-14-samays-dreams.svg" width="112" alt="An open dishwasher with the rack pulled out">
<img src="ink/2026-01-27-growing-pains.svg" width="100" alt="A tiny onesie on a clothesline">

A drawing is optional. Save a transparent SVG in `ink/` with the same dated filename as the Markdown post. For example, `_posts/2026/2026-07-03-thai-food-beverages.md` pairs with [a bowl of noodles](ink/2026-07-03-thai-food-beverages.svg) at `ink/2026-07-03-thai-food-beverages.svg`.

Jekyll finds the file during the build and includes its path in `posts.json`. The same drawing appears beside the title in the archive and on the post, and in the homepage opening when featured. CSS supplies the ink colour in both themes. No extra front matter or illustration tools are required. See [AGENTS.md](AGENTS.md#decide-on-a-sketch-for-every-new-post) for the drawing and review process.

## Preview and check

With Ruby 4.0 and Bundler installed, run:

```sh
bundle install
bundle exec jekyll build --strict_front_matter
python3 script/check_site.py _site
bundle exec jekyll serve
```

Open http://localhost:4000. Jekyll writes the site to `_site/`, including the post pages, archive JSON, Atom feed, and sitemap. The source templates for those data files are at the repository root.

## Deploy

[The Pages workflow](.github/workflows/pages.yml) builds and verifies pull requests and pushes to `main` and `jekyll`. Only a successful push build on `main` deploys the generated site. Commit the source Markdown and any matching SVG together. Leave `_site/` out of Git.
