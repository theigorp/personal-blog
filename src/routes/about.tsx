import { createFileRoute, Link } from "@tanstack/react-router";
import { site } from "@/lib/site";

const title = `About — ${site.name}`;
const description = `${site.name} is a fullstack software engineer building SaaS products, from backend architecture to polished interfaces.`;

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const focus = [
  {
    title: "Product engineering",
    body: "Turning fuzzy ideas into shipped features — scoping, building, measuring, and iterating with the people who use them.",
  },
  {
    title: "SaaS architecture",
    body: "Multi-tenant data models, billing, auth, background jobs, and the boring infrastructure that keeps a product up at 3 a.m.",
  },
  {
    title: "Developer experience",
    body: "Codebases that are easy to change: clear boundaries, good tests, fast feedback loops, and documentation people actually read.",
  },
];

const toolbox = [
  "TypeScript",
  "React",
  "Node.js",
  "PostgreSQL",
  "Redis",
  "REST & GraphQL",
  "Docker",
  "AWS",
  "CI/CD",
  "Testing",
];

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
      <header>
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">About</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
          I'm {site.name}, a fullstack engineer who likes shipping things that last.
        </h1>
      </header>

      <div className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-muted-foreground">
        <p>
          I work across the whole stack — designing APIs and data models, building interfaces, and
          getting it all deployed and observable. Most of my time goes into SaaS products, where
          the interesting problems sit right between engineering and business.
        </p>
        <p>
          I started this blog to think out loud. Writing forces me to understand things properly,
          and if a post saves someone else an afternoon of debugging or a bad architectural
          decision, even better.
        </p>
      </div>

      <section className="mt-20">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          What I focus on
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {focus.map((f) => (
            <div key={f.title} className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <h3 className="font-semibold text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Toolbox
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {toolbox.map((t) => (
            <li
              key={t}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground"
            >
              {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 rounded-2xl bg-primary px-7 py-9 text-primary-foreground">
        <h2 className="text-2xl font-semibold">Let's connect</h2>
        <p className="mt-2 max-w-md opacity-80">
          Open to interesting conversations about SaaS, engineering, and building products. The
          best way to reach me is LinkedIn.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={site.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md bg-primary-foreground px-4 py-2 text-sm font-medium text-primary transition-opacity hover:opacity-90"
          >
            Message me on LinkedIn
          </a>
          <a
            href={site.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-primary-foreground/25 px-4 py-2 text-sm font-medium transition-colors hover:border-primary-foreground/60"
          >
            See my GitHub
          </a>
          <Link to="/articles" className="px-2 py-2 text-sm opacity-80 transition-opacity hover:opacity-100">
            Read my articles →
          </Link>
        </div>
      </section>
    </div>
  );
}
