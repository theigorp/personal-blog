import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articles = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/articles",
    // The URL slug is always the filename without `.md`, never a `slug:` front matter field.
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  // Unknown fields fail the build, so a misspelled `draft` can never publish a draft.
  schema: z.strictObject({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
    tags: z.array(z.string()),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
