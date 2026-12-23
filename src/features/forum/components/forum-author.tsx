"use client";

import { BadgeCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, toneFromText, Tooltip } from "@/components/ui";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import Link from "@/i18next/navigation";

// "5m ago"; empty while prerendering (the clock is read in the browser only)
export function ForumAge({ iso, className }: { iso: string; className?: string }) {
  const { t } = useTranslation();
  const now = useNow();
  return (
    <time dateTime={iso} title={new Date(iso).toLocaleString()} className={cn("text-xs font-medium whitespace-nowrap text-muted tabular-nums", className)}>
      {now ? t("forum.ago", { age: formatAge(iso, t, now) }) : null}
    </time>
  );
}

// The company's name (a link to its profile while it exists) with the verified badge
// `showBadge` false in the feed: every forum member is verified, so the mark says nothing there
export function ForumAuthorName({ author, showBadge = true, className }: { author: ForumAuthor; showBadge?: boolean; className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={cn("relative z-10 inline-flex min-w-0 items-center gap-1", className)}>
      {author.companyId ? (
        <Link
          href={`/company/${encodeURIComponent(author.companyId)}`}
          className="-my-0.5 truncate py-0.5 text-sm font-semibold text-foreground underline-offset-2 hover:text-accent-strong hover:underline"
        >
          {author.companyName}
        </Link>
      ) : (
        <span className="truncate text-sm font-semibold text-muted">{author.companyName}</span>
      )}
      {showBadge && author.isVerified && (
        <Tooltip content={t("forum.verified")}>
          <BadgeCheck size={16} className="shrink-0 text-accent-strong" aria-label={t("forum.verified")} />
        </Tooltip>
      )}
    </span>
  );
}

// Avatar, name and a line under it (topic · age on a post, age on a comment)
export function ForumAuthorLine({ author, meta, size = "sm" }: { author: ForumAuthor; meta: React.ReactNode; size?: "xs" | "sm" }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={author.companyName} size={size} color="default" tone={author.companyId ? toneFromText(author.companyName) : undefined} />
      <div className="flex min-w-0 flex-col">
        <ForumAuthorName author={author} />
        <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted">{meta}</div>
      </div>
    </div>
  );
}
