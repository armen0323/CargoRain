"use client";

import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ReviewRow } from "@/components/cargo";
import { ButtonLink, Card, RatingStars } from "@/components/ui";
import { NoReviews } from "@/features/freight/components/company-reviews";
import { cn } from "@/helpers/utils/cn";

const PREVIEW_COUNT = 3;

// The company's rating and its 3 newest reviews; in a tall column they share the height that is left
export function CompanyReviewsCard({ profile, companyId, className }: { profile: CompanyProfile; companyId: string; className?: string }) {
  const { t } = useTranslation();
  const reviews = profile.reviews?.slice(0, PREVIEW_COUNT) ?? [];
  const average = profile.rating?.average;
  const count = profile.rating?.count ?? reviews.length;
  return (
    <Card padding="none" className={cn("flex min-w-0 flex-col gap-3 border border-border/60 px-5 pt-4 pb-1 tall:gap-4", className)}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">{t("company.reviews")}</h2>
        {count > reviews.length && (
          <ButtonLink href={`/company/reviews?id=${encodeURIComponent(companyId)}`} variant="ghost-accent" size="xs" className="-mr-3">
            {t("web.companyPage.allReviews")} <ArrowRight size={16} aria-hidden />
          </ButtonLink>
        )}
      </div>
      {average != null && (
        <Card variant="rating" padding="none" className="flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 tall:px-4 tall:py-3.5">
          <span className="text-2xl font-bold tabular-nums">{average.toFixed(1)}</span>
          <span className="flex flex-col gap-0.5">
            <RatingStars rating={average} size={20} />
            <span className="text-xs text-muted tabular-nums">{t("company.reviewsCount", { count })}</span>
          </span>
        </Card>
      )}
      {reviews.length ? (
        <ul className="flex flex-1 flex-col">
          {reviews.map((review) => (
            <li key={review.id} className="flex-auto border-t border-border/60 py-2.5 tall:py-4">
              <ReviewRow review={review} isDetailed />
            </li>
          ))}
        </ul>
      ) : (
        average == null && <NoReviews />
      )}
    </Card>
  );
}
