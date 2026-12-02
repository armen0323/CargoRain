"use client";

import { useTranslation } from "react-i18next";
import { RatingStars } from "@/components/ui/rating-stars";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { Avatar } from "@/components/ui/avatar";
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
        {author && <Avatar name={author} size="sm" className="size-9 text-xs" />}
        <div className="flex min-w-0 flex-1 flex-col">
          {author && <p className="truncate text-sm font-semibold">{author}</p>}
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
