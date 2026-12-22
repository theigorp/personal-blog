import { defineConfig } from "vitest/config";

// These tests build the site once, then serve it in the Workers runtime.
export default defineConfig({
  test: { dir: "./tests/worker", testTimeout: 30_000, hookTimeout: 60_000 },
});
