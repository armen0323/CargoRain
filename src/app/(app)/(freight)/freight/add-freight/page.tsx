"use client";

import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { CargoForm } from "@/features/freight/components/cargo-form";
import useAddCargo from "@/features/freight/hooks/useAddCargo";
import { emptyCargoFormValues, toAddCargoPayload } from "@/schema/cargo.schema";

// Mobile: app/(freight)/freight/add-freight.tsx. On success useAddCargo opens My Shipments.
export default function AddFreightPage() {
  const { t } = useTranslation();
  const { mutate: addCargo, isPending } = useAddCargo();
  return (
    <PageContainer className="items-center">
      <div className="w-full max-w-2xl">
        <PageHeader title={t("load.addFreight")} back={{ href: "/board", label: t("tabs.board") }} />
      </div>
      <CargoForm defaultValues={emptyCargoFormValues} onSubmit={(values) => addCargo(toAddCargoPayload(values))} isPending={isPending} submitLabel={t("load.postFreight")} />
    </PageContainer>
  );
}
