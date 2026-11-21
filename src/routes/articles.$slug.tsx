import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatDate, getAdjacentPosts, getPost } from "@/lib/posts";
import { site } from "@/lib/site";
import { SocialLinks } from "@/components/SocialLinks";

export const Route = createFileRoute("/articles/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post, ...getAdjacentPosts(params.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: `Article not found — ${site.name}` }, { name: "robots", content: "noindex" }] };
    }
    const { post } = loaderData;
    const title = `${post.title} — ${site.name}`;
    return {
      meta: [
        { title },
        { name: "description", content: post.excerpt },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.excerpt },
        { property: "og:type", content: "article" },
        { property: "article:published_time", content: post.date },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-6 py-32 text-center">
      <h1 className="text-3xl font-semibold">Article not found</h1>
      <p className="mt-3 text-muted-foreground">It may have been moved or unpublished.</p>
      <Link to="/articles" className="link-underline mt-6 inline-block text-sm">
        Browse all articles
      </Link>
    </div>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const { post, newer, older } = Route.useLoaderData();

  return (
    <article className="mx-auto max-w-2xl px-6 pt-14 sm:pt-20">
      <Link
        to="/articles"
        className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        All articles
      </Link>

      <header className="mt-8 border-b border-border pb-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs uppercase tracking-wider text-muted-foreground">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden>·</span>
          <span>{post.readingMinutes} min read</span>
        </div>
        <h1 className="mt-4 text-3xl font-semibold leading-tight text-foreground sm:text-[2.6rem]">
          {post.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
        {post.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-highlight-soft px-2.5 py-0.5 text-xs font-medium text-highlight"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="prose-article mt-10">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: ({ href, children }) => {
              const external = href?.startsWith("http");
              return (
                <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {children}
                </a>
              );
            },
          }}
        >
          {post.content}
        </ReactMarkdown>
      </div>

      <aside className="mt-16 flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display font-semibold text-foreground">Written by {site.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {site.role}. Say hello on LinkedIn or browse my code on GitHub.
          </p>
        </div>
        <SocialLinks />
      </aside>

      {(newer || older) && (
        <nav className="mt-10 grid gap-4 sm:grid-cols-2">
          {older ? (
            <Link
              to="/articles/$slug"
              params={{ slug: older.slug }}
              className="group rounded-xl border border-border p-5 transition-colors hover:border-ring hover:bg-card"
            >
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowLeft className="h-3 w-3" /> Older
              </span>
              <p className="mt-1.5 font-display font-medium leading-snug group-hover:text-highlight">
                {older.title}
              </p>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link
              to="/articles/$slug"
              params={{ slug: newer.slug }}
              className="group rounded-xl border border-border p-5 text-right transition-colors hover:border-ring hover:bg-card"
            >
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                Newer <ArrowRight className="h-3 w-3" />
              </span>
              <p className="mt-1.5 font-display font-medium leading-snug group-hover:text-highlight">
                {newer.title}
              </p>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
