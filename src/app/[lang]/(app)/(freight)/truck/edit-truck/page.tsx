"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { StepFormSkeleton } from "@/components/form/step-form";
import { ButtonLink, ErrorState, NotFoundState } from "@/components/ui";
import { TruckForm } from "@/features/truck/components/truck-form";
import { useEditTruck, useTruckDetails } from "@/features/truck/hooks/useTruckActions";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { toEditTruckPayload, truckToFormValues, type TruckFormValues } from "@/schema/truck.schema";
import { useRouter } from "@/i18next/navigation";

// Edit a posted truck: the add-truck steps, filled from GET /truck/{id},
// saving only what changed (PUT /truck/{id}). Web only: the mobile app has no edit screen yet
export default function EditTruckPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const { data: truck, isLoading, error, refetch, isRefetching } = useTruckDetails(id);
  const { mutate: editTruck, isPending } = useEditTruck();
  // Fixed once loaded, so a background refetch doesn't reset the form
  const initial = useMemo(
    () => (truck ? truckToFormValues(truck) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [truck?.id],
  );

  const header = <PageHeader title={t("truck.editTruck")} back={{ href: "/my-shipments", label: t("tabs.myShipments") }} />;

  if (isLoading) {
    return (
      <PageContainer size="form">
        {header}
        <StepFormSkeleton />
      </PageContainer>
    );
  }

  if (error || !truck || !initial) {
    const isGone = !id || isNotFoundError(error);
    return (
      <PageContainer size="form">
        {header}
        {isGone ? (
          <NotFoundState title={t("truck.notFound")} description={t("web.notFoundLinkDesc")} action={<ButtonLink href="/my-shipments">{t("tabs.myShipments")}</ButtonLink>} />
        ) : (
          <ErrorState title={t("truck.detailsLoadFailed")} description={error ? getApiErrorMessage(error, t) : undefined} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer size="form">
      {header}
      <TruckForm
        defaultValues={initial}
        onSubmit={(values) => {
          const payload = toEditTruckPayload(values, initial as TruckFormValues);
          // Nothing changed: no request (PUT needs at least one field)
          if (Object.keys(payload).length === 0) return router.push("/my-shipments");
          editTruck({ id, payload });
        }}
        isPending={isPending}
        submitLabel={t("truck.saveChanges")}
      />
    </PageContainer>
  );
}
