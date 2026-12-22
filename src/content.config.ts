import { defineCollection } from "astro:content";
import { glob, type Loader } from "astro/loaders";
import { z } from "astro/zod";

const articleFiles = glob({
  pattern: "**/*.md",
  base: "./src/content/articles",
  // The URL slug is always the filename without `.md`, never a `slug:` front matter field.
  generateId: ({ entry }) => entry.replace(/\.md$/, ""),
});

/**
 * Astro publishes the images of every stored entry, even one without a page.
 * So outside the dev server (the only one with a watcher), drafts are stored without their images.
 */
const articleLoader: Loader = {
  name: "article-loader",
  load: (context) => {
    if (context.watcher) return articleFiles.load(context);
    const { store } = context;
    const set: typeof store.set = (entry) =>
      store.set(entry.data.draft ? { ...entry, assetImports: undefined } : entry);
    return articleFiles.load({ ...context, store: { ...store, set } });
  },
};

const articles = defineCollection({
  loader: articleLoader,
  // Unknown fields fail the build, so a misspelled `draft` can never publish a draft.
  schema: z.strictObject({
    title: z.string(),
    // Not `z.coerce.date()`, which turns a blank date into 1970.
    date: z.date(),
    excerpt: z.string(),
    tags: z.array(z.string()),
    updated: z.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
