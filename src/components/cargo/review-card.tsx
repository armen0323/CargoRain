"use client";

import { useTranslation } from "react-i18next";
import { RatingStars } from "@/components/ui/rating-stars";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { Avatar } from "@/components/ui/avatar";
import { toneFromText } from "@/components/ui/icon-badge";
import { cn } from "@/helpers/utils/cn";
import { cardShell } from "./load-card";

// Stars, age, the reviewing company and its text (load-board review-card.tsx)
export function ReviewCard({ review, className }: { review: CompanyReview; className?: string }) {
  const { t } = useTranslation();
  const now = useNow();
  const author = review.author?.companyName;
  return (
    <article className={cn(cardShell, "gap-3", className)}>
      <div className="flex items-center gap-3">
        {author && <Avatar name={author} size="xs" />}
        <div className="flex min-w-0 flex-1 flex-col">
          {author && <p className="text-sm font-semibold wrap-break-word">{author}</p>}
          <span className="text-xs text-muted">{now != null && `${formatAge(review.createdAt, t, now)} ${t("common.ago")}`}</span>
        </div>
        <span className="flex items-center gap-1.5 rounded-lg bg-warning-soft px-2 py-1">
          <RatingStars rating={review.rating} size={12} />
          <span className="text-xs font-semibold text-warning-soft-foreground tabular-nums">{review.rating.toFixed(1)}</span>
        </span>
      </div>
      {review.text && <p className="text-sm leading-relaxed text-foreground/85">{review.text}</p>}
    </article>
  );
}

// The same review as a plain row inside another card (truck page): two lines of its text.
// isDetailed: its stars beside the name and more of the text, in a bubble on a tall desktop (company page)
export function ReviewRow({ review, isDetailed }: { review: CompanyReview; isDetailed?: boolean }) {
  const { t } = useTranslation();
  const now = useNow();
  const author = review.author?.companyName;
  if (isDetailed) {
    return (
      <article className="flex items-start gap-3">
        {author && <Avatar name={author} size="sm" tone={toneFromText(author)} />}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-2">
            {author && (
              <span className="min-w-0 text-base leading-snug font-semibold wrap-break-word text-foreground" title={author}>
                {author}
              </span>
            )}
            <RatingStars rating={review.rating} size={14} className="shrink-0" />
          </div>
          <span className="text-xs text-muted">{now != null && `${formatAge(review.createdAt, t, now)} ${t("common.ago")}`}</span>
          {review.text && (
            <div className="mt-1.5 tall:mt-2 tall:rounded-2xl tall:rounded-tl-md tall:bg-background tall:px-3.5 tall:py-2.5">
              <p className="line-clamp-3 text-sm wrap-break-word text-foreground">{review.text}</p>
            </div>
          )}
        </div>
      </article>
    );
  }
  return (
    <article className="flex items-start gap-3">
      {author && <Avatar name={author} size="xs" tone={toneFromText(author)} />}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex items-baseline gap-1.5">
          {author && <span className="truncate text-sm font-semibold text-foreground">{author}</span>}
          {now != null && (
            <span className="shrink-0 text-xs text-muted">
              {author && "· "}
              {formatAge(review.createdAt, t, now)} {t("common.ago")}
            </span>
          )}
        </p>
        {review.text ? <p className="line-clamp-2 text-sm wrap-break-word text-muted">{review.text}</p> : <RatingStars rating={review.rating} size={14} />}
      </div>
    </article>
  );
}
