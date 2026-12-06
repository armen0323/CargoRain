"use client";

import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { TruckForm } from "@/features/truck/components/truck-form";
import useAddTruck from "@/features/truck/hooks/useAddTruck";
import { emptyTruckFormValues, toAddTruckPayload } from "@/schema/truck.schema";

// Mobile: app/(freight)/truck/add-truck.tsx. On success useAddTruck opens My Shipments.
export default function AddTruckPage() {
  const { t } = useTranslation();
  const { mutate: addTruck, isPending } = useAddTruck();
  return (
    <PageContainer className="items-center">
      <div className="w-full max-w-2xl">
        <PageHeader title={t("load.addTruck")} back={{ href: "/board", label: t("tabs.board") }} />
      </div>
      <TruckForm defaultValues={emptyTruckFormValues} onSubmit={(values) => addTruck(toAddTruckPayload(values))} isPending={isPending} submitLabel={t("truck.postTruck")} />
    </PageContainer>
  );
}
