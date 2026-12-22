"use client";

import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ButtonLink, ErrorState, FormCardSkeleton, NotFoundState } from "@/components/ui";
import { useCargoDetails } from "@/features/freight/hooks/useCargoDetails";
import { OfferForm } from "@/features/offers/components/offer-form";
import { useSentOffer } from "@/features/offers/hooks/useOffers";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { formatPlaceName } from "@/helpers/utils/cargo-format";

// Mobile: app/(listings)/offers/make.tsx. Make an offer on someone else's load (?id=), or edit the
// one already sent. An answered offer can't be edited: the form then makes a new one
export default function MakeOfferPage() {
  const { t } = useTranslation();
  const id = useSearchParams().get("id") ?? "";
  const { data: cargo, error, refetch, isRefetching } = useCargoDetails(id);
  const { data: lastOffer, isLoading: isOfferLoading } = useSentOffer(id, !!id);
  const sentOffer = lastOffer?.status === "pending" ? lastOffer : undefined;
  const isGone = !id || isNotFoundError(error);

  const renderForm = () => {
    if (isGone) {
      return (
        <NotFoundState
          title={t("load.notAvailableTitle")}
          description={t("load.notAvailableDesc")}
          action={
            <ButtonLink href="/board" variant="primary">
              {t("web.notFoundAction")}
            </ButtonLink>
          }
        />
      );
    }
    if (error && !cargo) return <ErrorState description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    if (!cargo || isOfferLoading) return <FormCardSkeleton fields={5} />;
    return <OfferForm key={sentOffer?.id ?? "new"} cargo={cargo} sentOffer={sentOffer} />;
  };

  return (
    <PageContainer size="form">
      <PageHeader
        title={t(sentOffer ? "offers.edit" : "offers.make")}
        description={cargo && `${formatPlaceName(cargo.pickUp)} → ${formatPlaceName(cargo.delivery)}`}
        back={isGone ? { href: "/board", label: t("tabs.board") } : { href: `/freight/${encodeURIComponent(id)}`, label: t("load.loadDetails") }}
      />
      {renderForm()}
    </PageContainer>
  );
}
