export type SiteArticle = {
  id: string;
  slug: string;
  title: string;
  date: string;
  modified: string;
  excerpt: string;
  content: string;
  image: string;
  image_alt: string;
  image_position: string;
  categories: { name: string; slug: string }[];
  author: string;
  seo_title: string;
  seo_description: string;
  word_count: number;
  source_id: string;
  status: "draft" | "publish";
};

function parseValue(raw: string): unknown {
  const value = raw.trim();
  if (!value) return "";
  if (value.startsWith('"')) {
    try { return JSON.parse(value); } catch { return value.slice(1, -1); }
  }
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  const number = Number(value);
  return Number.isFinite(number) && /^-?\d+(\.\d+)?$/.test(value) ? number : value;
}

function parseFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n)?/);
  if (!match) return { data: {}, body: source };
  const lines = match[1].split(/\r?\n/);
  const data: Record<string, unknown> = {};
  for (let index = 0; index < lines.length; index += 1) {
    const field = lines[index].match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!field) continue;
    const key = field[1];
    const raw = field[2] ?? "";
    if (raw.trim()) {
      data[key] = parseValue(raw);
      continue;
    }
    const values: unknown[] = [];
    let next = index + 1;
    while (next < lines.length && /^\s+-\s+/.test(lines[next])) {
      values.push(parseValue(lines[next].replace(/^\s+-\s+/, "")));
      next += 1;
    }
    data[key] = values;
    index = next - 1;
  }
  return { data, body: source.slice(match[0].length).replace(/^(?:\r?\n)+/, "") };
}

function slugify(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const rawFiles = import.meta.glob<string>("../content/blog/posts/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const articles: SiteArticle[] = Object.entries(rawFiles).map(([file, raw]) => {
  const { data, body } = parseFrontmatter(raw);
  const title = String(data.title ?? "");
  const categoryNames = Array.isArray(data.categories)
    ? data.categories.map((value) => String(value)).filter(Boolean)
    : typeof data.category === "string" && data.category ? [data.category] : [];
  const categorySlugs = Array.isArray(data.categorySlugs) ? data.categorySlugs.map(String) : [];
  const draft = data.draft === true || String(data.status ?? data.post_status ?? "").toLowerCase() === "draft";
  const basename = file.split("/").pop()?.replace(/\.md$/i, "") ?? "";
  return {
    id: String(data.id ?? basename),
    slug: String(data.slug ?? basename),
    title,
    date: String(data.date ?? ""),
    modified: String(data.lastmod ?? data.modified ?? data.date ?? ""),
    excerpt: String(data.excerpt ?? ""),
    content: body,
    image: String(data.image ?? data.featuredImage ?? ""),
    image_alt: String(data.image_alt ?? data.featuredImageAlt ?? ""),
    image_position: String(data.image_position ?? "center 50%"),
    categories: categoryNames.map((name, index) => ({ name, slug: categorySlugs[index] || slugify(name) })),
    author: String(data.author ?? "Dra. Rúbia De Carli"),
    seo_title: String(data.seo_title ?? ""),
    seo_description: String(data.seo_description ?? ""),
    word_count: Number(data.word_count ?? 0),
    source_id: String(data.source_id ?? ""),
    status: draft ? "draft" : "publish",
  };
}).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
