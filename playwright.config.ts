import { defineConfig, devices } from "@playwright/test";

const builtSite = "http://localhost:4331";
const devSite = "http://localhost:4332";
// Lets the servers delete their temporary copy of the site.
const gracefulShutdown = { signal: "SIGTERM", timeout: 5_000 } as const;

// Runs against the fixture Articles: once as the production build, once as the dev server.
export default defineConfig({
  testDir: "./tests/browser",
  forbidOnly: !!process.env.CI,
  projects: [
    { name: "built", testMatch: ["built.spec.ts", "server-error.spec.ts"], use: { ...devices["Desktop Chrome"], baseURL: builtSite } },
    { name: "dev", testMatch: "dev.spec.ts", use: { ...devices["Desktop Chrome"], baseURL: devSite } },
  ],
  webServer: [
    { command: "node tests/browser/serve.ts preview 4331", url: builtSite, gracefulShutdown },
    { command: "node tests/browser/serve.ts dev 4332", url: devSite, gracefulShutdown },
  ],
});
