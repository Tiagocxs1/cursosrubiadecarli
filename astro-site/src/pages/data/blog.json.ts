import { articles } from "../../lib/articles";

export const prerender = true;

const posts = articles
  .filter((article) => article.status === "publish")
  .map((article) => ({
    id: article.id,
    org_id: "rubia-courses",
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    cover_image: article.image,
    status: "publish",
    type: null,
    tags: article.categories.map((category) => category.name),
    author: article.author,
    published_at: article.date,
    created_at: article.date,
  }));

export function GET() {
  return new Response(JSON.stringify(posts), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}
