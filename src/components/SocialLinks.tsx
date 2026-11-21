import { Github, Linkedin } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const items = [
  { href: site.links.linkedin, label: "LinkedIn", Icon: Linkedin },
  { href: site.links.github, label: "GitHub", Icon: Github },
];

export function SocialLinks({
  size = "md",
  withLabels = false,
}: {
  size?: "sm" | "md";
  withLabels?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {items.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={cn(
            "inline-flex items-center gap-2 rounded-md text-muted-foreground transition-colors hover:text-foreground",
            withLabels
              ? "border border-border bg-card px-3.5 py-2 text-sm font-medium shadow-soft hover:border-ring"
              : size === "sm"
                ? "p-1.5"
                : "p-2",
          )}
        >
          <Icon className={size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]"} strokeWidth={1.75} />
          {withLabels && <span>{label}</span>}
        </a>
      ))}
    </div>
  );
}
