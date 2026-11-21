import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { formatDate, type Post } from "@/lib/posts";

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            to="/articles/$slug"
            params={{ slug: post.slug }}
            className="group -mx-4 flex flex-col gap-2 rounded-lg px-4 py-6 transition-colors hover:bg-card sm:flex-row sm:gap-8"
          >
            <time
              dateTime={post.date}
              className="shrink-0 pt-0.5 text-xs uppercase tracking-wider text-muted-foreground sm:w-28"
            >
              {formatDate(post.date)}
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="flex items-start gap-2 text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-highlight">
                <span>{post.title}</span>
                <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </h3>
              <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground">
                {post.excerpt}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-muted px-2.5 py-0.5">
                    {tag}
                  </span>
                ))}
                <span className="ml-1">{post.readingMinutes} min read</span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
