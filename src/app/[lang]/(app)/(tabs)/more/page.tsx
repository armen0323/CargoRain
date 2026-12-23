"use client";

import { Ban, Bell, Heart, Map, MessagesSquare, Search, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { CountBadge, SettingsGroup, SettingsRow } from "@/components/ui";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useNotifications";
import { getAccountLock } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";

// Mobile: app/(tabs)/more.tsx. Links to the screens that aren't tabs.
export default function MorePage() {
  const { t } = useTranslation();
  // The forum and other companies open up once our team verifies the company
  const isLocked = useAuthStore((s) => !!getAccountLock(s.user));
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
        <SettingsGroup title={t("tabs.moreGroups.community")}>
          <SettingsRow icon={MessagesSquare} tone="teal" label={t("forum.title")} href="/forum" isDisabled={isLocked} />
        </SettingsGroup>
        <SettingsGroup title={t("tabs.moreGroups.companies")}>
          <SettingsRow icon={Search} tone="blue" label={t("tabs.searchCompany")} href="/search-company" isDisabled={isLocked} />
          <SettingsRow icon={Star} tone="amber" label={t("tabs.favoriteCompanies")} href="/favorite-companies" />
          <SettingsRow icon={Ban} tone="pink" label={t("tabs.blockedCompanies")} href="/blocked-companies" />
        </SettingsGroup>
      </div>
    </PageContainer>
  );
}
