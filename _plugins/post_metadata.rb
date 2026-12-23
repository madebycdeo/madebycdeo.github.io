require "date"
require "set"

# Metadata shared by the archive, feeds, and post layout.
Jekyll::Hooks.register :site, :post_read do |site|
  posts = site.posts.docs
  sources = Dir.glob(File.join(site.source, "_posts", "**", "*.md"))
  if sources.size != posts.size
    raise Jekyll::Errors::FatalException, "Every Markdown post must be published and named YYYY-MM-DD-slug.md"
  end

  posts.each do |post|
    filename = post.relative_path.delete_prefix("/").delete_prefix("_posts/")
    unless filename.match?(%r{\A\d{4}/\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.md\z})
      raise Jekyll::Errors::FatalException, "Invalid post filename: #{filename}"
    end

    metadata = File.read(post.path).split(/^---\s*$\n/, 3)[1]
    fields = metadata && YAML.safe_load(metadata, permitted_classes: [Date, Time])
    date = fields && fields["date"].to_s
    unless date&.match?(/\A\d{4}-\d{2}-\d{2}\z/) && Date.iso8601(date) && !fields["title"].to_s.strip.empty?
      raise Jekyll::Errors::FatalException, "Post requires an explicit title and YYYY-MM-DD date: #{filename}"
    end

    # Keep dated margin notes out of the original excerpt and reading time.
    prose = post.content.gsub(%r{<div class="annotated" markdown="1">(.*?)<aside class="margin-note".*?</aside>\s*</div>}m, '\1')
    words = prose.split.size
    excerpt = prose.gsub(/!\[.*?\]\(.*?\)/, "")
                  .gsub(/\[([^\]]+)\]\(.*?\)/, '\1')
                  .gsub(/`[^`]*`/, "").gsub(/\#{1,6}\s*/, "")
                  .gsub(/[*_]{1,3}([^*_]+)[*_]{1,3}/, '\1')
                  .gsub(/^\s*[-*>|]+\s*/, "").split.join(" ")[0, 300].rstrip
    post.data["summary"] = {
      "title" => post.data["title"], "date" => date, "filename" => filename,
      "url" => post.url, "excerpt" => excerpt, "minutes" => [(words + 100) / 200, 1].max
    }
    sketch = "ink/#{File.basename(filename, ".md")}.svg"
    post.data["summary"]["sketch"] = "/#{sketch}" if File.file?(File.join(site.source, sketch))
  end

  ordered = posts.sort_by { |post| [-post.date.to_i, post.data["summary"]["filename"]] }
  summaries = ordered.map { |post| post.data["summary"] }
  if summaries.map { |post| post["url"] }.uniq.size != summaries.size
    raise Jekyll::Errors::FatalException, "Duplicate post URLs"
  end

  keywords = summaries.map do |summary|
    summary["excerpt"].downcase.scan(/[a-z0-9]+/).select { |word| word.size > 4 }.to_set
  end
  ordered.each_with_index do |post, index|
    post.data["newer_post"] = summaries[index - 1] if index.positive?
    post.data["older_post"] = summaries[index + 1]
    candidates = summaries.each_index.reject { |other| other == index }
    scores = candidates.to_h { |other| [other, (keywords[index] & keywords[other]).size] }
    matches = candidates.select { |other| scores[other].positive? }
    related = matches.empty? ? candidates : matches.sort_by { |other| [-scores[other], other] }
    post.data["related_posts"] = related.first(3).map { |other| summaries[other] }
  end
  site.data["latest_post"] = ordered.first
  site.data["post_index"] = summaries
end
