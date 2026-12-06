"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Tabs } from "@/components/ui";
import { FavoriteLoads } from "@/features/favorites/components/favorite-loads";
import { FavoriteTrucks } from "@/features/favorites/components/favorite-trucks";
import { useAuthStore } from "@/store/auth.store";

type View = "loads" | "trucks";

// Mobile: app/(activity)/favorites.tsx. Loads for everyone; combo companies
// also save trucks.
export default function FavoritesPage() {
  const { t } = useTranslation();
  const isCombo = useAuthStore((s) => s.user?.companyType === "combo");
  const [view, setView] = useState<View>("loads");

  return (
    <PageContainer>
      <PageHeader title={t("tabs.favorites")} />
      {isCombo && (
        <Tabs
          aria-label={t("tabs.favorites")}
          items={[
            { value: "loads", label: t("load.cargoBoard") },
            { value: "trucks", label: t("tabs.trucks") },
          ]}
          value={view}
          onValueChange={setView}
          className="w-full sm:w-80"
          fullWidth
        />
      )}
      {isCombo && view === "trucks" ? <FavoriteTrucks /> : <FavoriteLoads />}
    </PageContainer>
  );
}
