import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createSite, type TestSite } from "./build-site";

const valid = { title: "Broken", date: "2026-01-01", excerpt: "An excerpt.", tags: "[Personal]" };
const markdown = (fields: Record<string, string>) =>
  `---\n${Object.entries(fields).map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\nBody.\n`;

describe.concurrent("a production build with published Articles and a draft", () => {
  let site: TestSite;
  beforeAll(async () => {
    site = await createSite({ articles: "fixtures" });
    await site.build();
  });
  afterAll(() => site?.remove());

  it("serves the Writing index and one page per published Article under /writing", async () => {
    const files = await site.files();
    expect(files.filter((file) => file.startsWith("writing"))).toEqual([
      "writing/index.html",
      "writing/new-year.html",
      "writing/old-times.html",
      "writing/spring.html",
    ]);
    expect(files.filter((file) => file.startsWith("articles"))).toEqual([]);
  });

  it("links every published Article from the Writing index, newest first", async () => {
    const html = await site.read("writing/index.html");
    expect([...html.matchAll(/href="(\/writing\/[^"]+)"/g)].map((match) => match[1])).toEqual([
      "/writing/spring",
      "/writing/new-year",
      "/writing/old-times",
    ]);
  });

  it("renders the Article's title and body", async () => {
    const html = await site.read("writing/spring.html");
    expect(html).toMatch(/<h1[^>]*>Spring<\/h1>/);
    expect(html).toContain("FIXTUREWORD");
  });

  it("builds a 500 page that needs no other file and has no footer", async () => {
    const html = await site.read("500.html");
    expect(html).toContain("Something broke on my end.");
    expect(html).not.toMatch(/<link|<img|<iframe|\ssrc=|@import|url\(|\bimport\b/i);
    expect(html).not.toContain("<footer");
  });

  it("leaves the draft out of every file", async () => {
    for (const file of await site.files()) {
      expect(file).not.toContain("draft-only");
      expect(await site.read(file), file).not.toMatch(/unfinished|Not ready yet|Secret/i);
    }
  });
});

describe.concurrent("a production build with no published Articles", () => {
  it("succeeds, with an empty Writing index", async () => {
    const site = await createSite({ articles: "none", extra: { "wip.md": markdown({ ...valid, draft: "true" }) } });
    try {
      await site.build();
      expect((await site.files()).filter((file) => file.startsWith("writing"))).toEqual(["writing/index.html"]);
      expect(await site.read("writing/index.html")).toContain("Nothing published yet.");
    } finally {
      await site.remove();
    }
  });
});

describe.concurrent("Remarkbox ownership", () => {
  it.each([
    ["is claimed on Home once there is an owner key", "0b1c2d3e-0000-11f1-8000-040140774501", 1],
    ["is not claimed without an owner key", "", 0],
  ])("%s", async (_, key, count) => {
    const site = await createSite({ articles: "none" });
    try {
      const config = join(site.root, "src/lib/site.ts");
      const source = await readFile(config, "utf8");
      expect(source).toMatch(/remarkboxOwnerKey: "/);
      await writeFile(config, source.replace(/remarkboxOwnerKey: "[^"]*"/, `remarkboxOwnerKey: "${key}"`));
      await site.build();
      const found = (await site.read("index.html")).match(/<meta name="remarkbox-verify"[^>]*>/g) ?? [];
      expect(found).toEqual(Array(count).fill(`<meta name="remarkbox-verify" content="${key}">`));
    } finally {
      await site.remove();
    }
  });
});

describe.concurrent("a build that isn't for production", () => {
  it.each(["development", "test"])("fails instead of publishing drafts: NODE_ENV=%s", async (nodeEnv) => {
    const site = await createSite({ articles: "fixtures" });
    try {
      await expect(site.build({ NODE_ENV: nodeEnv })).rejects.toThrow(`NODE_ENV is "${nodeEnv}"`);
    } finally {
      await site.remove();
    }
  });
});

describe.concurrent("invalid front matter", () => {
  it.each([
    ["a missing excerpt", { title: valid.title, date: valid.date, tags: valid.tags }, "excerpt"],
    ["an invalid date", { ...valid, date: "someday" }, "date"],
    ["a blank date", { ...valid, date: "" }, "date"],
    ["a date that is only a year", { ...valid, date: "2026" }, "date"],
    ["a day that doesn't exist", { ...valid, date: "2026-02-30" }, "date"],
    ["a month that doesn't exist", { ...valid, date: "2026-13-05" }, "date"],
    ["an updated day that doesn't exist", { ...valid, updated: "2026-09-31" }, "updated"],
    ["a blank updated date", { ...valid, updated: "" }, "updated"],
    ["a draft value that is not true or false", { ...valid, draft: "maybe" }, "draft"],
    ["a misspelled field", { ...valid, drfat: "true" }, "drfat"],
  ])("fails the build: %s", async (_, fields, message) => {
    const site = await createSite({ articles: "fixtures", extra: { "broken.md": markdown(fields) } });
    try {
      await expect(site.build()).rejects.toThrow(new RegExp(`broken[\\s\\S]*${message}`));
    } finally {
      await site.remove();
    }
  });
});
