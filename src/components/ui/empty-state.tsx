import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Animation } from "./animation";

interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  // In place of the animation, e.g. an IconBadge of what goes here (Favorites' heart)
  icon?: ReactNode;
  className?: string;
}

// Every list needs an empty state: the shared "empty" animation (load-board
// assets/animations/empty.json, served from /empty.json) with a title and hint
export function EmptyState({ title, description, action, icon, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-4 py-10 text-center", className)}>
      {icon ?? <Animation src="/empty.json" />}
      <p className={cn("text-lg font-medium text-foreground", icon ? "mt-5" : "-mt-6")}>{title}</p>
      {description && <p className="mt-2 max-w-(--reading-max-width) text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
