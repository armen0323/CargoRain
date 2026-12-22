"use client";

import { SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";

interface NotFoundStateProps {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  // The only heading of its page (the 404 page itself)
  isPage?: boolean;
}

// 404: a page, or the load / truck / company / member a link points to, doesn't
// exist (deleted, never existed, or a broken id). A large soft "404" with a
// search badge, the reason, and a way out. Used by app/not-found.tsx and by
// detail pages when isNotFoundError(error) — never the raw server message.
export function NotFoundState({ title, description, action, className, isPage }: NotFoundStateProps) {
  const { t } = useTranslation();
  const Title = isPage ? "h1" : "p";
  return (
    <div className={cn("flex flex-col items-center justify-center px-4 py-12 text-center", className)}>
      <div className="relative flex flex-col items-center" aria-hidden>
        <span className="text-8xl leading-none font-bold tracking-tighter text-accent-soft tabular-nums select-none sm:text-9xl">404</span>
        <span className="-mt-7 flex size-14 items-center justify-center rounded-full border border-border bg-surface text-accent-strong shadow-surface">
          <SearchX size={24} />
        </span>
      </div>
      <Title className="mt-5 text-lg font-medium text-foreground">{title ?? t("web.notFoundTitle")}</Title>
      <p className="mt-1 max-w-(--reading-max-width) text-sm text-muted">{description ?? t("web.notFoundDesc")}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
