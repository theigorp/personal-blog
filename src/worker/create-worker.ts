export interface Env {
  /** The built site. */
  ASSETS: { fetch(input: URL): Promise<Response> };
}

/** Answers a request under `/api/`, or returns undefined if there is no such endpoint. */
type Api = (request: Request, env: Env) => Response | undefined | Promise<Response | undefined>;

/**
 * Wraps the API with the answers every endpoint shares: 404 for an unknown path and 500 for a failure,
 * as the designed page when a browser asks for HTML and as JSON otherwise.
 */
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
  // The pages are `404.html` and `500.html`, which static assets serve without the extension.
  const page = await env.ASSETS.fetch(new URL(`/${status}`, request.url));
  return new Response(page.body, { status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
