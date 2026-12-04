import type { ReactNode, MouseEvent } from "react";
import { cn } from "../../lib/cn";
import { isExternal, resolveHref } from "../../lib/links";
import { scrollToHash } from "../../lib/lenis";

type Variant = "light" | "dark" | "glass" | "blue";
const variants: Record<Variant, string> = {
  light: "bg-white text-[#0b1622] hover:bg-white/90",
  dark: "bg-ink text-paper hover:opacity-90",
  glass: "bg-white/15 text-white ring-1 ring-inset ring-white/30 backdrop-blur-xl hover:bg-white/25",
  blue: "bg-blue text-white hover:bg-deep",
};

export function Button({ href, children, variant = "light", className, icon }: { href: string; children: ReactNode; variant?: Variant; className?: string; icon?: ReactNode }) {
  const url = resolveHref(href);
  const ext = isExternal(url);
  const onClick = (e: MouseEvent) => {
    if (url.startsWith("#") && url.length > 1 && scrollToHash(url)) e.preventDefault();
  };
  return (
    <a
      href={url}
      onClick={onClick}
      {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "group/button inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-body font-semibold tracking-[-0.01em] whitespace-nowrap transition-[background-color,color,scale] duration-300 active:scale-[0.97]",
        variants[variant],
        className,
      )}
    >
      {icon}
      {/* texto que "rola" no hover, como no template */}
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-out group-hover/button:-translate-y-full">{children}</span>
        <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-out group-hover/button:translate-y-0">{children}</span>
      </span>
    </a>
  );
}
