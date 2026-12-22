import { fileURLToPath } from "node:url";
import { sync } from "astro";
import { getViteConfig } from "astro/config";

// The content module is tested against the fixture site's Articles, not the real ones.
// `sync` stores content in `cacheDir`, while Vitest reads it from `.astro` as the dev server does.
const fixtureSite = { root: "./tests/fixtures/site", cacheDir: "./.astro", logLevel: "error" } as const;

export default async (env: { mode: string; command: "serve" | "build" }) => {
  await sync(fixtureSite);
  const testConfig = { test: { dir: fileURLToPath(new URL("./tests/unit", import.meta.url)) } };
  return getViteConfig(testConfig as never, fixtureSite)(env);
};
