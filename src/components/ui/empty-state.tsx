import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Animation } from "./animation";

interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

// Every list needs an empty state: the shared "empty" animation (load-board
// assets/animations/empty.json, served from /empty.json) with a title and hint
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-4 py-10 text-center", className)}>
      <Animation src="/empty.json" />
      <p className="-mt-6 text-lg font-medium text-foreground">{title}</p>
      {description && <p className="mt-2 max-w-(--reading-max-width) text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
