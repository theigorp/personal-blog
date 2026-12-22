import { defineConfig } from "vitest/config";

// Each test file builds copies of the site, so these tests are slower than the unit tests.
export default defineConfig({
  test: { dir: "./tests/site", testTimeout: 60_000, hookTimeout: 60_000, maxConcurrency: 4 },
});
