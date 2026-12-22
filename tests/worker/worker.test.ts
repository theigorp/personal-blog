import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestHarness, experimental_readRawConfig, type TestHarness } from "wrangler";
import { createSite, type TestSite } from "../site/build-site";

const html = { headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" } };
const json = { headers: { Accept: "application/json" } };

let site: TestSite;
beforeAll(async () => {
  site = await createSite({ articles: "fixtures" });
  await site.build();
});
afterAll(() => site?.remove());

/** Serves the built site with the real Wrangler config, optionally with another Worker as its code. */
async function serve(main = join(site.root, "src/worker/index.ts")): Promise<TestHarness> {
  const { rawConfig } = experimental_readRawConfig({ config: resolve("wrangler.jsonc") });
  const assets = { ...rawConfig.assets, directory: join(site.root, "dist") };
  const server = createTestHarness({ root: site.root, workers: [{ config: { ...rawConfig, main, assets } }] });
  await server.listen();
  return server;
}

describe("the site on Workers", () => {
  let server: TestHarness;
  beforeAll(async () => {
    server = await serve();
  });
  afterAll(() => server?.close());

  it.each([
    ["/", "Recent writing"],
    ["/writing/", "Spring"],
    ["/writing/spring", "FIXTUREWORD"],
  ])("serves the page at %s", async (path, text) => {
    const response = await server.fetch(path, { ...html, redirect: "manual" });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain(text);
  });

  it.each(["/nope", "/writing/nope", "/api/nope"])("answers %s with the 404 page", async (path) => {
    const response = await server.fetch(path, html);
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(await response.text()).toContain("Page not found");
  });

  it("answers a JSON request for an unknown API path with a JSON 404", async () => {
    const response = await server.fetch("/api/nope", json);
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found" });
  });
});

describe("a Worker that fails", () => {
  let server: TestHarness;
  beforeAll(async () => {
    server = await serve(resolve("tests/worker/failing-worker.ts"));
  });
  afterAll(() => server?.close());

  it.each(["GET", "POST"])("answers an HTML %s request with the 500 page", async (method) => {
    const response = await server.fetch("/api/anything", { ...html, method, redirect: "manual" });
    expect(response.status).toBe(500);
    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const body = await response.text();
    expect(body).toContain("Something broke on my end.");
    expect(body).not.toContain("Secret details");
  });

  it.each([
    ["that accepts JSON", json],
    ["with no preference", {}],
  ])("answers a request %s with a JSON error", async (_, init) => {
    const response = await server.fetch("/api/anything", init);
    expect(response.status).toBe(500);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ error: "Internal server error" });
  });

  it("doesn't affect pages", async () => {
    expect((await server.fetch("/writing/spring", html)).status).toBe(200);
    expect((await server.fetch("/nope", html)).status).toBe(404);
  });
});
