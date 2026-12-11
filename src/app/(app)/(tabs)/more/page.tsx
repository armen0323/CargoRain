"use client";

import { Ban, Bell, Heart, Map, Search, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { CountBadge, SettingsGroup, SettingsRow } from "@/components/ui";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useNotifications";

// Mobile: app/(tabs)/more.tsx. Links to the screens that aren't tabs.
export default function MorePage() {
  const { t } = useTranslation();
  const unreadCount = useUnreadNotificationsCount();
  return (
    <PageContainer>
      <PageHeader title={t("tabs.more")} />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <SettingsGroup title={t("tabs.moreGroups.general")}>
          <SettingsRow icon={Heart} tone="red" label={t("tabs.favorites")} href="/favorites" />
          <SettingsRow icon={Map} tone="green" label={t("tabs.map")} href="/map" />
          <SettingsRow
            icon={Bell}
            tone="violet"
            label={t("tabs.notifications")}
            value={<CountBadge count={unreadCount} label={unreadCount ? t("notifications.unreadCount", { count: unreadCount }) : undefined} />}
            href="/notifications"
          />
        </SettingsGroup>
        <SettingsGroup title={t("tabs.moreGroups.companies")}>
          <SettingsRow icon={Search} tone="blue" label={t("tabs.searchCompany")} href="/search-company" />
          <SettingsRow icon={Star} tone="amber" label={t("tabs.favoriteCompanies")} href="/favorite-companies" />
          <SettingsRow icon={Ban} tone="pink" label={t("tabs.blockedCompanies")} href="/blocked-companies" />
        </SettingsGroup>
      </div>
    </PageContainer>
  );
}
