import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

const DOTS = { success: "bg-success", warning: "bg-warning", danger: "bg-danger", accent: "bg-accent", default: "bg-muted" };

// A number with a colored-dot caption (load-board team-stats.tsx)
export function StatTile({ value, label, tone = "default", className }: { value: ReactNode; label: ReactNode; tone?: keyof typeof DOTS; className?: string }) {
  return (
    <div className={cn("flex flex-1 flex-col gap-1.5 rounded-2xl bg-surface p-3.5 shadow-surface", className)}>
      <span className="text-2xl font-semibold text-foreground">{value}</span>
      <span className="flex items-center gap-1.5 text-xs text-muted">
        <span className={cn("size-2 rounded-full", DOTS[tone])} />
        <span className="truncate">{label}</span>
      </span>
    </div>
  );
}
