"use client";

import { useTranslation } from "react-i18next";
import { RatingStars } from "@/components/ui/rating-stars";
import { Surface } from "@/components/ui/surface";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";

// Stars, age, the reviewing company and its text (load-board review-card.tsx)
export function ReviewCard({ review, className }: { review: CompanyReview; className?: string }) {
  const { t } = useTranslation();
  const now = useNow();
  return (
    <Surface className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <div className="flex items-center justify-between gap-3">
        <RatingStars rating={review.rating} />
        <span className="text-xs text-muted">{now != null && `${formatAge(review.createdAt, t, now)} ${t("common.ago")}`}</span>
      </div>
      {review.author?.companyName && <p className="truncate font-semibold">{review.author.companyName}</p>}
      {review.text && <p className="text-sm text-foreground/85">{review.text}</p>}
    </Surface>
  );
}
