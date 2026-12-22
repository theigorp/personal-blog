import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getAdjacentArticles,
  getAllTags,
  getArticles,
  getArticlesByYear,
  getRecentArticles,
} from "../../src/lib/articles";

const slugs = (articles: { slug: string }[]) => articles.map((article) => article.slug);

afterEach(() => vi.unstubAllEnvs());

describe("getArticles", () => {
  it("lists published Articles newest first in production", async () => {
    vi.stubEnv("PROD", true);
    expect(slugs(await getArticles())).toEqual(["spring", "new-year", "old-times"]);
  });

  it("includes drafts in dev", async () => {
    vi.stubEnv("PROD", false);
    expect(slugs(await getArticles())).toEqual(["unfinished", "spring", "new-year", "old-times"]);
  });

  it("exposes the front matter and the Article's URL", async () => {
    const spring = (await getArticles()).find((article) => article.slug === "spring");
    expect(spring).toMatchObject({
      url: "/writing/spring",
      title: "Spring",
      date: new Date("2026-04-10"),
      updated: new Date("2026-05-02"),
      excerpt: "About spring.",
      tags: ["Engineering", "SaaS"],
      draft: false,
    });
  });
});

describe("getArticlesByYear", () => {
  it("groups published Articles by year, newest year first", async () => {
    vi.stubEnv("PROD", true);
    const years = await getArticlesByYear();
    expect(years.map(({ year, articles }) => [year, slugs(articles)])).toEqual([
      [2026, ["spring", "new-year"]],
      [2025, ["old-times"]],
    ]);
  });
});

describe("getAllTags", () => {
  it("lists each Tag of the published Articles once, alphabetically", async () => {
    vi.stubEnv("PROD", true);
    expect(await getAllTags()).toEqual(["Engineering", "Personal", "SaaS"]);
  });
});

describe("getAdjacentArticles", () => {
  it.each([
    ["new-year", "old-times", "spring"],
    ["old-times", undefined, "new-year"],
    ["spring", "new-year", undefined],
  ])("gives the older and newer neighbours of %s", async (slug, previous, next) => {
    vi.stubEnv("PROD", true);
    const adjacent = await getAdjacentArticles(slug);
    expect([adjacent.previous?.slug, adjacent.next?.slug]).toEqual([previous, next]);
  });

  it("rejects an unknown slug", async () => {
    await expect(getAdjacentArticles("nope")).rejects.toThrow("nope");
  });
});

describe("getRecentArticles", () => {
  it("returns the N most recent published Articles", async () => {
    vi.stubEnv("PROD", true);
    expect(slugs(await getRecentArticles(2))).toEqual(["spring", "new-year"]);
  });
});

describe("reading time", () => {
  it("is in whole minutes at about 200 words a minute, and at least 1", async () => {
    const minutes = Object.fromEntries((await getArticles()).map((a) => [a.slug, a.readingMinutes]));
    // spring.md has 605 words; new-year.md has 3.
    expect(minutes).toMatchObject({ spring: 3, "new-year": 1 });
  });
});
