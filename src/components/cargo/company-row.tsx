import type { ComponentProps, ReactNode } from "react";
import { Avatar, Skeleton } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import Link from "@/i18next/navigation";

interface CompanyRowProps {
  name: string;
  href: string;
  // e.g. the company type and review count
  subtitle?: ReactNode;
  // A third, quieter line, e.g. "Blocked on 12.03.2026"
  meta?: ReactNode;
  // Greys the avatar out, e.g. for a blocked company
  isMuted?: boolean;
  // A chip next to the name
  badge?: ReactNode;
  // Buttons at the end of the row (they stay clickable above the row link)
  actions?: ReactNode;
  className?: string;
}

// One company in a list (search results, favorite and blocked companies).
// The whole row opens the profile; `actions` replace mobile's swipe actions.
export function CompanyRow({ name, href, subtitle, meta, isMuted, badge, actions, className }: CompanyRowProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-focus has-[a:focus-visible]:ring-inset",
        className,
      )}
    >
      <Avatar name={name} size="sm" color={isMuted ? "default" : "accent"} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <Link href={href} className="truncate text-base font-medium text-foreground after:absolute after:inset-0 focus-visible:outline-none">
            {name}
          </Link>
          {badge}
        </div>
        {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
        {meta && <p className="truncate text-xs text-muted">{meta}</p>}
      </div>
      {actions && <div className="relative z-10 flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}

// The card the rows sit in, with dividers between them
export function CompanyList({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn("flex flex-col divide-y divide-separator overflow-hidden rounded-3xl bg-surface shadow-surface", className)} />;
}

export function CompanyRowSkeleton() {
  return (
    <div className="flex min-h-16 items-center gap-3 px-4 py-3">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/4" />
      </div>
    </div>
  );
}
