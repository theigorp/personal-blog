// Serves a temporary copy of the site with the fixture Articles: `node serve.ts <preview|dev> <port>`.
// Uses Astro's JS API because the CLI moves its servers to the background when an AI agent runs it.
import { rmSync } from "node:fs";
import { dev, preview } from "astro";
import { createSite } from "../site/build-site.ts";

const [command, port] = process.argv.slice(2);
const site = await createSite({ articles: "fixtures" });
// Synchronous, because Vite also exits on SIGTERM and wouldn't wait for an async cleanup.
process.on("exit", () => rmSync(site.root, { recursive: true, force: true }));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit());

if (command === "preview") await site.build();
const start = command === "preview" ? preview : dev;
await start({ root: site.root, server: { port: Number(port) }, logLevel: "warn" });
