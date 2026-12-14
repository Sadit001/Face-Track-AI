import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type BadgeVariant =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "violet"
  | "demo";

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: "bg-surface-muted text-text-secondary border-border-subtle",
  info: "bg-blue-500/10 text-blue-400 border-blue-500/25",
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/25",
  danger: "bg-rose-500/10 text-rose-400 border-rose-500/25",
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/25",
  demo: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
};

export function Badge({
  variant = "neutral",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        badgeVariants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
