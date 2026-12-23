"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { StepFormSkeleton } from "@/components/form/step-form";
import { ButtonLink, ErrorState, NotFoundState } from "@/components/ui";
import { CargoForm } from "@/features/freight/components/cargo-form";
import { refreshCargoLists } from "@/features/freight/hooks/useAddCargo";
import { useCargoDetails } from "@/features/freight/hooks/useCargoDetails";
import useEditCargo from "@/features/freight/hooks/useEditCargo";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { cargoDetailsToFormValues, toEditCargoPayload } from "@/schema/cargo.schema";
import { useRouter } from "@/i18next/navigation";

// Mobile: app/(freight)/freight/edit-freight.tsx. Edit an Active load: the
// add-freight steps, filled from GET /cargo/{id}, saving only what changed.
export default function EditFreightPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const queryClient = useQueryClient();
  const { data: cargo, isLoading, error, refetch, isRefetching } = useCargoDetails(id);
  const { mutate: editCargo, isPending } = useEditCargo(id);
  // Fixed once loaded, so a background refetch doesn't reset the form
  const initial = useMemo(
    () => (cargo ? cargoDetailsToFormValues(cargo) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cargo?.id],
  );

  const header = <PageHeader title={t("load.editFreight")} back={{ href: "/my-shipments", label: t("tabs.myShipments") }} />;

  if (isLoading) {
    return (
      <PageContainer size="form">
        {header}
        <StepFormSkeleton />
      </PageContainer>
    );
  }

  if (error || !cargo || !initial) {
    const isGone = !id || isNotFoundError(error);
    return (
      <PageContainer size="form">
        {header}
        {isGone ? (
          <NotFoundState
            title={t("load.notAvailableTitle")}
            description={t("load.notAvailableDesc")}
            action={<ButtonLink href="/my-shipments">{t("tabs.myShipments")}</ButtonLink>}
          />
        ) : (
          <ErrorState description={error ? getApiErrorMessage(error, t) : undefined} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer size="form">
      {header}
      <CargoForm
        defaultValues={initial}
        onSubmit={(values) => {
          const payload = toEditCargoPayload(values, initial);
          // Nothing changed: no request, but still refresh My Shipments so every save leaves the list current
          if (Object.keys(payload).length === 0) {
            refreshCargoLists(queryClient);
            return router.back();
          }
          editCargo(payload);
        }}
        isPending={isPending}
        submitLabel={t("common.save")}
      />
    </PageContainer>
  );
}
