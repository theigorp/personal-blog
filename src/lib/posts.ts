export type Post = {
  slug: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  excerpt: string;
  tags: string[];
  readingMinutes: number;
  content: string;
};

type FrontMatter = {
  slug?: string;
  title?: string;
  date?: string;
  excerpt?: string;
  tags?: string;
  draft?: string;
};

// Each article is a markdown file in src/content/posts with a small front-matter block.
const files = import.meta.glob("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export function parseFrontMatter(raw: string): { data: FrontMatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const [, head = "", body = ""] = match;
  const data: Record<string, string> = {};
  for (const line of head.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (/^".*"$/.test(value) || /^'.*'$/.test(value)) value = value.slice(1, -1);
    data[key] = value;
  }
  return { data: data as FrontMatter, body: body.trim() };
}

function parseTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((t) => t.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

export function readingTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

const posts: Post[] = Object.entries(files)
  .flatMap(([path, raw]): Post[] => {
    const { data, body } = parseFrontMatter(raw);
    if (data.draft === "true") return [];
    const slug = data.slug || (path.split("/").pop() ?? path).replace(/\.md$/, "");
    return [
      {
        slug,
        title: data.title || slug,
        date: data.date || "1970-01-01",
        excerpt: data.excerpt || "",
        tags: parseTags(data.tags),
        readingMinutes: readingTime(body),
        content: body,
      },
    ];
  })
  .sort((a, b) => (a.date < b.date ? 1 : -1));

export function getAllPosts(): Post[] {
  return posts;
}

export function getRecentPosts(count = 3): Post[] {
  return posts.slice(0, count);
}

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): { newer: Post | undefined; older: Post | undefined } {
  const i = posts.findIndex((p) => p.slug === slug);
  if (i === -1) return { newer: undefined, older: undefined };
  return { newer: posts[i - 1], older: posts[i + 1] };
}

export function groupByYear(list: Post[]): { year: string; posts: Post[] }[] {
  const map = new Map<string, Post[]>();
  for (const p of list) {
    const y = p.date.slice(0, 4);
    map.set(y, [...(map.get(y) ?? []), p]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, posts]) => ({ year, posts }));
}

export function formatDate(iso: string): string {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
