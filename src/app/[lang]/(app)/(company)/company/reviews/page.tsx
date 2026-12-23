"use client";

import { notFound, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ReviewCard } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { EmptyState, ErrorState, InfiniteLoader, Skeleton } from "@/components/ui";
import { useCompanyReviews } from "@/features/company/hooks/useCompanyProfile";
import { useBack } from "@/helpers/hooks/useBack";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { FEATURES } from "@/consts/features";

// Mobile: app/(company)/company/reviews.tsx. All reviews a company received.
export default function CompanyReviewsPage() {
  if (!FEATURES.reviews) notFound();
  const { t } = useTranslation();
  const id = useSearchParams().get("id") ?? "";
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useCompanyReviews(id);
  const back = useBack({ href: `/company/${id}`, label: t("company.title") });
  const reviews = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((review) => (seen.has(review.id) ? false : (seen.add(review.id), true)));
  }, [data]);

  return (
    <PageContainer>
      <PageHeader title={t("company.reviews")} back={back} />
      {isPending ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-3xl" />
          ))}
        </div>
      ) : isError && !reviews.length ? (
        <ErrorState title={t("company.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !reviews.length ? (
        <EmptyState title={t("load.noReviewsYet")} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
          <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
        </div>
      )}
    </PageContainer>
  );
}
