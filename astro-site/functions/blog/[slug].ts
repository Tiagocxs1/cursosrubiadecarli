export async function onRequest({ request, next }: {
  request: Request;
  next: (request?: Request) => Promise<Response>;
}) {
  const url = new URL(request.url);
  const slug = decodeURIComponent(url.pathname.replace(/\/+$/, "").split("/").pop() || "");

  // Internal React renderer used after the static Markdown index confirms publication.
  if (slug === "post") return next();
  if (!slug) return new Response("Not Found", { status: 404 });

  try {
    const dataResponse = await next(new Request(new URL("/data/blog.json", url.origin), {
      headers: { Accept: "application/json" },
    }));
    if (!dataResponse.ok) throw new Error("Static editorial index unavailable.");
    const posts = await dataResponse.json() as Array<Record<string, unknown>>;
    const found = posts.some((item) => String(item.slug || "") === slug || String(item.id || "") === slug);
    if (!found) {
      return new Response("Not Found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=60" },
      });
    }
    return next(new Request(new URL("/blog/post/", url.origin), request));
  } catch {
    return new Response("Service Unavailable", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=30" },
    });
  }
}
