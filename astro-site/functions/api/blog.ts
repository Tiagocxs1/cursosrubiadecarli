export async function onRequestGet({ request, next }: {
  request: Request;
  next: (request?: Request) => Promise<Response>;
}) {
  const url = new URL(request.url);
  try {
    const dataResponse = await next(new Request(new URL("/data/blog.json", url.origin), {
      headers: { Accept: "application/json" },
    }));
    if (!dataResponse.ok) throw new Error("Static editorial index unavailable.");
    const allPosts = await dataResponse.json() as Array<Record<string, unknown>>;
    const slug = url.searchParams.get("slug")?.trim() || "";
    const headers = { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" };
    if (slug) {
      const post = allPosts.find((item) => String(item.slug || "") === slug || String(item.id || "") === slug) ?? null;
      return Response.json(post, { status: post ? 200 : 404, headers });
    }
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 3) || 3));
    return Response.json(allPosts.slice(0, limit), { headers });
  } catch {
    return Response.json({ error: "Não foi possível carregar os artigos." }, { status: 503 });
  }
}
