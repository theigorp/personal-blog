import { createFileRoute } from "@tanstack/react-router";
import { getAllPosts, groupByYear } from "@/lib/posts";
import { site } from "@/lib/site";
import { PostList } from "@/components/PostList";

const title = `Articles — ${site.name}`;
const description =
  "Every article on SaaS, product engineering and software craftsmanship, newest first.";

export const Route = createFileRoute("/articles/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArticlesPage,
});

function ArticlesPage() {
  const posts = getAllPosts();
  const years = groupByYear(posts);

  return (
    <div className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
      <header className="mb-14">
        <h1 className="text-4xl font-semibold text-foreground sm:text-5xl">Articles</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Longer thoughts on building SaaS, shipping software, and growing as an engineer.{" "}
          <span className="text-sm">{posts.length} posts so far.</span>
        </p>
      </header>
      <div className="space-y-14">
        {years.map(({ year, posts: yearPosts }) => (
          <section key={year}>
            <h2 className="mb-2 text-sm text-muted-foreground">{year}</h2>
            <PostList posts={yearPosts} />
          </section>
        ))}
      </div>
    </div>
  );
}
