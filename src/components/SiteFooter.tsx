import { site } from "@/lib/site";
import { SocialLinks } from "./SocialLinks";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-3xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {site.name}. Written by hand, shipped with care.
        </p>
        <SocialLinks size="sm" />
      </div>
    </footer>
  );
}
