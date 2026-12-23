export interface Env {
  ASSETS: { fetch(input: URL): Promise<Response> };
}

type Api = (request: Request, env: Env) => Response | undefined | Promise<Response | undefined>;

export function createWorker(api: Api) {
  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      try {
        return (await api(request, env)) ?? (await errorResponse(request, env, 404, "Not found"));
      } catch (error) {
        console.error(error);
        return errorResponse(request, env, 500, "Internal server error");
      }
    },
  };
}

async function errorResponse(request: Request, env: Env, status: 404 | 500, message: string): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  if (!request.headers.get("Accept")?.includes("text/html")) {
    return Response.json({ error: message }, { status, headers });
  }
  // Without `.html`, because static assets answer `/500.html` with a redirect to `/500`.
  const page = await env.ASSETS.fetch(new URL(`/${status}`, request.url));
  return new Response(page.body, { status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
