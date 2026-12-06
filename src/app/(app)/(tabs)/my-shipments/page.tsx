"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ButtonLink, Tabs } from "@/components/ui";
import { MyLoadsTable } from "@/features/my-shipments/components/my-loads-table";
import { MyTrucks } from "@/features/my-shipments/components/my-trucks";
import useShipmentsTitleKey from "@/features/my-shipments/hooks/useShipmentsTitleKey";
import { useAuthStore } from "@/store/auth.store";

type View = "loads" | "trucks";

// Mobile: app/(tabs)/my-shipments.tsx. What the company posted: customers
// their loads, carriers their trucks, combo companies both (tabs).
export default function MyShipmentsPage() {
  const { t } = useTranslation();
  const titleKey = useShipmentsTitleKey();
  const companyType = useAuthStore((s) => s.user?.companyType);
  const [view, setView] = useState<View>("loads");
  const shown: View = companyType === "carrier" ? "trucks" : companyType === "combo" ? view : "loads";

  return (
    <PageContainer>
      <PageHeader
        title={t(titleKey)}
        actions={
          // The primary action posts what the page lists
          shown === "trucks" ? (
            <ButtonLink href="/truck/add-truck">
              <Plus size={18} aria-hidden /> {t("load.addTruck")}
            </ButtonLink>
          ) : (
            <ButtonLink href="/freight/add-freight">
              <Plus size={18} aria-hidden /> {t("myShipments.postLoad")}
            </ButtonLink>
          )
        }
      />
      {companyType === "combo" && (
        <Tabs
          aria-label={t(titleKey)}
          items={[
            { value: "loads", label: t("tabs.freights") },
            { value: "trucks", label: t("tabs.trucks") },
          ]}
          value={view}
          onValueChange={setView}
          className="w-full sm:w-80"
          fullWidth
        />
      )}
      {shown === "trucks" ? <MyTrucks /> : <MyLoadsTable />}
    </PageContainer>
  );
}
