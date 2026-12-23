import { readFile } from "node:fs/promises";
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
 * YAML turns a date that doesn't exist into a later one (February 30 becomes March 2) before the
 * schema sees it, so each parsed date is compared with the text in the file.
 */
async function checkDates(data: Record<string, unknown>, filePath: string) {
  const markdown = await readFile(filePath, "utf8");
  for (const field of ["date", "updated"]) {
    const date = data[field];
    if (!(date instanceof Date)) continue;
    const written = markdown.match(new RegExp(`^${field}:[ \\t]*(.*)`, "m"))?.[1] ?? "";
    if (!written.startsWith(date.toISOString().slice(0, 10))) {
      throw new Error(`${filePath}: \`${field}\` must be a real date written as YYYY-MM-DD, not "${written.trim()}"`);
    }
  }
}

/**
 * Astro publishes the images of every stored entry, even one without a page.
 * So outside the dev server (the only one with a watcher), drafts are stored without their images.
 */
const articleLoader: Loader = {
  name: "article-loader",
  load: (loaderContext) => {
    const parseData: typeof loaderContext.parseData = async (entry) => {
      const data = await loaderContext.parseData(entry);
      if (entry.filePath) await checkDates(data, entry.filePath);
      return data;
    };
    const context = { ...loaderContext, parseData };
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
