import { getCollection, getEntry, render, type CollectionEntry } from "astro:content";

export interface Article {
  slug: string;
  url: string;
  title: string;
  date: Date;
  updated?: Date;
  excerpt: string;
  tags: string[];
  draft: boolean;
  readingMinutes: number;
}

const WORDS_PER_MINUTE = 200;

function readingMinutes(markdown: string): number {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

function toArticle(entry: CollectionEntry<"articles">): Article {
  return {
    slug: entry.id,
    url: `/writing/${entry.id}`,
    ...entry.data,
    readingMinutes: readingMinutes(entry.body ?? ""),
  };
}

/** Every Article a reader can open, newest first. Drafts are included in dev only. */
export async function getArticles(): Promise<Article[]> {
  const entries = await getCollection("articles", ({ data }) => !(import.meta.env.PROD && data.draft));
  return entries.map(toArticle).sort((a, b) => b.date.getTime() - a.date.getTime());
}

/** Articles grouped by year, newest year first. */
export async function getArticlesByYear(): Promise<{ year: number; articles: Article[] }[]> {
  const groups: { year: number; articles: Article[] }[] = [];
  for (const article of await getArticles()) {
    const year = article.date.getUTCFullYear();
    const current = groups.at(-1);
    if (current?.year === year) current.articles.push(article);
    else groups.push({ year, articles: [article] });
  }
  return groups;
}

/** Every Tag in use, once each, alphabetically. */
export async function getAllTags(): Promise<string[]> {
  const tags = (await getArticles()).flatMap((article) => article.tags);
  return [...new Set(tags)].sort((a, b) => a.localeCompare(b, "en"));
}

/** The next older (`previous`) and next newer (`next`) Article; undefined at either end. */
export async function getAdjacentArticles(slug: string): Promise<{ previous?: Article; next?: Article }> {
  const articles = await getArticles();
  const index = articles.findIndex((article) => article.slug === slug);
  if (index === -1) throw new Error(`No Article with slug "${slug}"`);
  return { previous: articles[index + 1], next: articles[index - 1] };
}

/** The `count` most recent Articles, newest first. */
export async function getRecentArticles(count: number): Promise<Article[]> {
  return (await getArticles()).slice(0, count);
}

/** The Article's body as a component: `<Content />`. */
export async function renderArticle(article: Article) {
  const entry = await getEntry("articles", article.slug);
  if (!entry) throw new Error(`No Article with slug "${article.slug}"`);
  return render(entry);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
