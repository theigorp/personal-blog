import { describe, expect, it } from "vitest";
import { getAllPosts, getRecentPosts, parseFrontMatter } from "@/lib/posts";

describe("posts", () => {
  it("lists articles newest first", () => {
    const dates = getAllPosts().map((p) => p.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("shows the 3 most recent articles on the home page", () => {
    const recent = getRecentPosts(3);
    expect(recent).toHaveLength(3);
    expect(recent[0]?.slug).toBe(getAllPosts()[0]?.slug);
  });

  it("parses front matter fields", () => {
    const { data, body } = parseFrontMatter("---\ntitle: Hi: there\ndate: 2026-01-02\n---\nBody");
    expect(data.title).toBe("Hi: there");
    expect(data.date).toBe("2026-01-02");
    expect(body).toBe("Body");
  });
});
