import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { getRecentPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import { PostList } from "@/components/PostList";
import { SocialLinks } from "@/components/SocialLinks";
import { InteractiveGrid } from "@/components/InteractiveGrid";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: site.title },
      { name: "description", content: site.description },
      { property: "og:title", content: site.title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const recent = getRecentPosts(3);

  return (
    <div className="overflow-x-clip">
      <div className="relative isolate mx-auto max-w-3xl px-6">
        <section className="relative pb-20 pt-20 sm:pt-28">
          <InteractiveGrid className="-top-10 bottom-0 left-1/2 w-screen -translate-x-1/2" />
          <h1 className="animate-in fade-in slide-in-from-bottom-3 text-4xl font-semibold leading-[1.1] text-foreground duration-700 sm:text-5xl">
            Hi, I'm {site.name.split(" ")[0]}. I build SaaS products end to end
            <span className="text-muted-foreground">
              {" "}
              — and write about what I learn along the way.
            </span>
          </h1>
          <p className="animate-in fade-in mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground duration-1000">
            From database schemas to the pixels users click, I care about software that is simple,
            reliable, and pleasant to work on. This is where I share notes on architecture, product
            engineering, and the craft.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition-opacity hover:opacity-90"
            >
              More about me
            </Link>
            <SocialLinks withLabels />
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Recent writing
            </h2>
            <Link
              to="/articles"
              className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              All articles
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <PostList posts={recent} />
        </section>
      </div>
    </div>
  );
}
