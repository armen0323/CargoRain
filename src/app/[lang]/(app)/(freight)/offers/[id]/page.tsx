"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { EmptyState, ErrorState } from "@/components/ui";
import { useCargoDetails } from "@/features/freight/hooks/useCargoDetails";
import { OfferCard } from "@/features/offers/components/offer-card";
import { offerGrid, OfferListSkeleton } from "@/features/offers/components/offer-list";
import { useOffers } from "@/features/offers/hooks/useOffers";
import { useBack } from "@/helpers/hooks/useBack";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { formatPlaceName } from "@/helpers/utils/cargo-format";
import { LIVE_OFFERS_MS } from "@/helpers/utils/live-polling";

// Mobile: app/(listings)/offers/[id].tsx. The offers on one of my loads: who offers, the day, price
// and payment they offer, and Accept / Decline. New ones appear by themselves while the page is open
export default function LoadOffersPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const back = useBack({ href: `/freight/${encodeURIComponent(id)}`, label: t("load.loadDetails") });
  const [isAnswering, setIsAnswering] = useState(false);
  const { data: offers, error, isPending, refetch, isRefetching } = useOffers(id, true, { every: LIVE_OFFERS_MS, isPaused: isAnswering });
  const { data: cargo } = useCargoDetails(id);

  const renderOffers = () => {
    if (isPending) return <OfferListSkeleton />;
    if (error && !offers) return <ErrorState description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    if (!offers?.length) return <EmptyState title={t("offers.emptyTitle")} description={t("offers.emptyDesc")} />;
    return (
      <ul className={offerGrid}>
        {offers.map((offer) => (
          <li key={offer.id} className="grid min-w-0">
            <OfferCard offer={offer} cargoId={id} onAnsweringChange={setIsAnswering} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <PageContainer>
      <PageHeader title={t("offers.title")} description={cargo && `${formatPlaceName(cargo.pickUp)} → ${formatPlaceName(cargo.delivery)}`} back={back} />
      {renderOffers()}
    </PageContainer>
  );
}
