"use client";

import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ReviewRow } from "@/components/cargo";
import { Card, IconBadge, RatingStars, Skeleton } from "@/components/ui";
import { useCompanyReviews } from "@/features/company/hooks/useCompanyProfile";
import Link from "@/i18next/navigation";

const getReviewsHref = (companyId: string) => `/company/reviews?id=${encodeURIComponent(companyId)}`;

// The company's rating with its stars; opens its reviews
export function CompanyRatingLink({ companyId, rating }: { companyId: string; rating: CompanyRating }) {
  const { t } = useTranslation();
  if (rating.average == null) return <p className="rounded-2xl bg-background px-3.5 py-2.5 text-sm text-muted">{t("load.noReviewsYet")}</p>;
  return (
    <Link
      href={getReviewsHref(companyId)}
      className="rounded-3xl transition-opacity duration-(--duration-fast) outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-focus"
    >
      <Card variant="rating" padding="none" className="flex items-center gap-3 px-3.5 py-2 tall:py-3">
        <span className="text-xl font-bold tabular-nums tall:text-2xl">{rating.average.toFixed(1)}</span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <RatingStars rating={rating.average} size={18} />
          <span className="text-xs text-muted tabular-nums">{t("company.reviewsCount", { count: rating.count })}</span>
        </span>
        <span className="text-sm font-semibold text-accent-strong">{t("web.truckPage.readReviews")}</span>
      </Card>
    </Link>
  );
}

// In the room the latest reviews would take. Phones only need the line
export function NoReviews() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-1 items-center justify-center gap-3 border-t border-border/60 py-4 xl:flex-col">
      <IconBadge icon={Star} tone="amber" size="lg" />
      <p className="text-sm text-muted">{t("load.noReviewsYet")}</p>
    </div>
  );
}

// The newest two reviews, three on a tall desktop. They only fill the room left, so a failed request shows nothing
export function LatestReviews({ companyId, count }: { companyId: string; count: number }) {
  const { t } = useTranslation();
  const { data, isPending } = useCompanyReviews(companyId);
  if (isPending) {
    return (
      <div className="flex flex-col gap-3 border-t border-border/60 pt-3 pb-3" aria-busy>
        {Array.from({ length: Math.min(count, 2) }, (_, i) => (
          <Skeleton key={i} className="h-14 rounded-2xl" />
        ))}
      </div>
    );
  }
  const reviews = data?.pages[0]?.data.slice(0, 3) ?? [];
  if (!reviews.length) return null;
  return (
    <ul aria-label={t("web.truckPage.latestReviews")} className="flex flex-1 flex-col">
      {reviews.map((review) => (
        <li key={review.id} className="flex flex-auto flex-col border-t border-border/60 py-2.5 nth-3:hidden tall:py-3.5 tall:nth-3:flex">
          <ReviewRow review={review} />
        </li>
      ))}
    </ul>
  );
}
