"""Check the published archive and its links after a Jekyll build."""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

ATOM = "{http://www.w3.org/2005/Atom}"
SITEMAP = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
site = Path(sys.argv[1])
posts = json.loads((site / "posts.json").read_text(encoding="utf-8"))
sources = sorted(Path("_posts").glob("*/*.md"))
urls = {f"/p/{post.stem}.html" for post in sources}
built_urls = {f"/p/{post.name}" for post in (site / "p").glob("*.html")}

assert len(posts) == len(sources) == len(urls)
assert {post["url"] for post in posts} == urls == built_urls
assert {post["filename"] for post in posts} == {
    source.relative_to("_posts").as_posix() for source in sources
}
assert posts == sorted(posts, key=lambda post: (-int(post["date"].replace("-", "")), post["filename"]))

feed = ET.parse(site / "feed.xml")
assert [urlsplit(entry.findtext(f"{ATOM}id")).path for entry in feed.findall(f"{ATOM}entry")] == [
    post["url"] for post in posts[:20]
]
sitemap = ET.parse(site / "sitemap.xml")
assert {urlsplit(node.text).path for node in sitemap.iter(f"{SITEMAP}loc")} == urls | {
    "/", "/about.html", "/side-projects.html"
}
home = (site / "index.html").read_text(encoding="utf-8")
shelf = home.split('class="project-shelf"', 1)[1].split("</nav>", 1)[0]
projects = (site / "side-projects.html").read_text(encoding="utf-8")
for path in ("2026-12-21-a-lego-memory-garden", "2026-12-21-beep",
             "2026-11-16-ecovacs-instinct", "2026-12-21-ghostbrush"):
    assert f'/p/{path}.html' in urls and f'href="/p/{path}.html"' in projects


def shelf_links(html):
    rows = re.findall(r'<div class="shelf-items">(.*?)</div>', html, re.S)
    links = [re.findall(r'<a href="([^"]+)"', row) for row in rows]
    assert all(len(row) == 4 for row in links[:-1])
    assert 1 <= len(links[-1]) <= 4
    return [url for row in links for url in row]


assert 'href="/side-projects.html"' in shelf
collection = shelf_links(projects)
assert set(collection) <= urls
assert shelf_links(shelf) == collection[:8]
assert (site / "projects/red-ball.html").is_file()

for post in posts:
    html = (site / post["url"].lstrip("/")).read_text(encoding="utf-8")
    assert f'<link rel="canonical" href="https://madebycdeo.github.io{post["url"]}">' in html
    assert f'<time datetime="{post["date"]}">' in html
    assert 'class="post-reader-title"' in html
    assert 'src="/charts.js"' not in html and "cdn.jsdelivr.net/npm/chart.js" not in html
    assert post["minutes"] >= 1
    sketch = f"ink/{Path(post['filename']).stem}.svg"
    if Path(sketch).is_file():
        assert post["sketch"] == "/" + sketch
        assert post["sketch"] in html
        ET.parse(site / sketch)
    else:
        assert "sketch" not in post

assert (site / "ink/chinmay.png").is_file()
for drawing in ("lost", "search"):
    ET.parse(site / "ink" / f"{drawing}.svg")

for filename in ("index.html", "view.html", "404.html", "layout.js", "style.css", "monthly-heatmap.js", "favicon.svg", "binder-clip.png", "favicon.ico"):
    assert (site / filename).is_file(), filename

# Safari may revisit the original favicon URL after the icon links change.
assert (site / "legohat_logo.png").read_bytes() == (site / "binder-clip.png").read_bytes()

print(f"Verified {len(posts)} post pages, archive metadata, feed, and sitemap.")
