import { Link } from "@tanstack/react-router";
import { site } from "@/lib/site";
import { SocialLinks } from "./SocialLinks";

const nav = [
  { to: "/articles", label: "Articles" },
  { to: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
        <Link
          to="/"
          className="font-display text-base font-semibold tracking-tight text-foreground transition-colors hover:text-highlight"
        >
          {site.name}
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <nav className="flex items-center gap-1">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground font-medium" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <span className="hidden h-5 w-px bg-border sm:block" />
          <SocialLinks size="sm" />
        </div>
      </div>
    </header>
  );
}
