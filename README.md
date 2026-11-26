# madebycdeo.github.io

A Markdown blog built with Jekyll and hosted on GitHub Pages. The homepage supports search, pagination, and month filtering. Posts use a shared layout with reading time, sharing links, and related posts.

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

Before merging the Jekyll migration to `main`, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The Pages workflow builds and verifies pull requests and pushes to `jekyll`. Successful builds on `main` deploy the `_site/` artifact.
