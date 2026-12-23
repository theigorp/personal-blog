// @ts-check
import { defineConfig } from "astro/config";

/**
 * With any other NODE_ENV, Astro makes a development build, which includes drafts.
 * @type {import("astro").AstroIntegration}
 */
const productionBuildsOnly = {
  name: "production-builds-only",
  hooks: {
    "astro:build:start": () => {
      const { NODE_ENV } = process.env;
      if (NODE_ENV !== "production") {
        throw new Error(`NODE_ENV is "${NODE_ENV}", so this build would publish drafts. Unset it or use "production".`);
      }
    },
  },
};

export default defineConfig({
  // Builds `writing/index.html` and `writing/<slug>.html`, so static hosts serve
  // the index at `/writing/` and each Article at `/writing/<slug>`.
  build: { format: "preserve" },
  integrations: [productionBuildsOnly],
});
