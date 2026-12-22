"use client";

import { Heart, Package, Pencil, Share2, Truck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ButtonLink, StatStrip, type StatStripItem } from "@/components/ui";
import { CompanyHead } from "@/features/account/components/company-head";
import { sumCounts, useFormat } from "@/features/analytics/components/parts";
import { useBoardAnalytics } from "@/features/analytics/hooks/useBoardAnalytics";
import useFavoriteCargos from "@/features/favorites/hooks/useFavoriteCargos";
import useFavoriteTrucks from "@/features/favorites/hooks/useFavoriteTrucks";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";

// The company's head card with its numbers on the board. A number that didn't load shows as a dash
export function AccountSummary() {
  const { t } = useTranslation();
  const format = useFormat();
  const user = useAuthStore((s) => s.user);
  const isApproved = !!user && isAccountApproved(user);
  const showLoads = user?.companyType !== "carrier";
  const showTrucks = user?.companyType !== "customer";
  const isCombo = user?.companyType === "combo";

  // The same 30 days Analytics opens with, so the two pages share one request
  const analytics = useBoardAnalytics("30", undefined, isApproved);
  const savedLoads = useFavoriteCargos();
  const savedTrucks = useFavoriteTrucks(isCombo);

  const show = (value?: number) => (value == null ? "—" : format(value));
  const { data } = analytics;
  const loadsTotal = savedLoads.data?.pages[0]?.pagination.total;
  const trucksTotal = isCombo ? savedTrucks.data?.pages[0]?.pagination.total : 0;
  const shares = data && sumCounts([showLoads ? data.loads?.shares : undefined, showTrucks ? data.trucks?.shares : undefined, data.profileShares]);
  const activeLoads = data?.now?.activeLoads;
  const activeTrucks = data?.now?.activeTrucks;
  const stats: StatStripItem[] = [
    ...(showLoads
      ? [
          {
            key: "loads",
            icon: Package,
            tone: "blue" as const,
            label: t("account.stats.activeLoads", { count: activeLoads ?? 0 }),
            value: show(activeLoads),
            isLoading: analytics.isLoading,
            href: "/my-shipments?status=active",
          },
        ]
      : []),
    ...(showTrucks
      ? [
          {
            key: "trucks",
            icon: Truck,
            tone: "violet" as const,
            label: t("account.stats.activeTrucks", { count: activeTrucks ?? 0 }),
            value: show(activeTrucks),
            isLoading: analytics.isLoading,
            href: "/my-shipments?view=trucks&status=active",
          },
        ]
      : []),
    {
      key: "saved",
      icon: Heart,
      tone: "pink",
      label: t("account.stats.saved"),
      value: show(loadsTotal != null && trucksTotal != null ? loadsTotal + trucksTotal : undefined),
      isLoading: savedLoads.isLoading || savedTrucks.isLoading,
      href: "/favorites",
    },
    {
      key: "shares",
      icon: Share2,
      tone: "teal",
      label: t("account.stats.shared"),
      value: show(shares?.count),
      isLoading: analytics.isLoading,
      href: isApproved ? "/analytics" : undefined,
    },
  ];

  return (
    <CompanyHead
      actions={
        <ButtonLink href="/account-info" size="sm" className="max-sm:grow">
          <Pencil size={16} aria-hidden /> {t("common.edit")}
        </ButtonLink>
      }
    >
      <StatStrip items={stats} />
    </CompanyHead>
  );
}
