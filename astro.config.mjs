// @ts-check
import { defineConfig } from "astro/config";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Builds `writing/index.html` and `writing/<slug>.html`, so static hosts serve
  // the index at `/writing/` and each Article at `/writing/<slug>`.
  build: { format: "preserve" },
});
