import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

/** Moldura de janela macOS (substitui o iPhone do template). */
export function MacWindow({ children, className, bare = false }: { children: ReactNode; className?: string; bare?: boolean }) {
  if (bare) {
    return <div className={cn("relative overflow-hidden rounded-[1.1cqw] shadow-[0_30px_80px_-20px_rgb(5_15_35/0.7)]", className)}>{children}</div>;
  }
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[14px] bg-[#0f2033] shadow-[0_30px_80px_-20px_rgb(5_15_35/0.7)] ring-1 ring-white/15",
        className,
      )}
    >
      {children}
    </div>
  );
}
