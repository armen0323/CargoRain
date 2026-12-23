"use client";

import { BellRing, Building2, Mail, Sparkles, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ErrorState, SettingsGroup, SettingsRow, SettingsRowSkeleton, Switch, type SettingsTone } from "@/components/ui";
import useUpdateEmailNotifications from "@/features/account/hooks/useUpdateEmailNotifications";
import { BrowserPushRow } from "@/features/notifications/components/browser-push-row";
import { useNotificationSettings, useUpdateNotificationSetting } from "@/features/notifications/hooks/useNotifications";
import { useAccountRole } from "@/features/team/hooks/useTeam";
import { isBusinessAccount } from "@/features/team/permissions";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { useAuthStore } from "@/store/auth.store";
import { FEATURES } from "@/consts/features";
import { notFound } from "next/navigation";

const CATEGORIES: { key: NotificationSettingKey; icon: LucideIcon; tone: SettingsTone }[] = [
  // The API's only switchable category (GET /notification/settings → categories)
  { key: "matching", icon: Sparkles, tone: "green" },
];

// No mobile screen: its switches are on Account (NotificationRows). GET / PATCH /notification/settings, each person their own:
// `push` turns every push off (kept across sign-ins), this browser's permission,
// the categories (account notifications can't be turned off), and the email switch
// (PATCH /profile/emailNotifications: the business account only).
export default function NotificationSettingsPage() {
  if (!FEATURES.notificationTools) notFound();
  const { t } = useTranslation();
  const { data: settings, error, isPending, isError, refetch, isRefetching } = useNotificationSettings();
  const { mutate: updateSetting } = useUpdateNotificationSetting();
  const canEditEmail = isBusinessAccount(useAccountRole());
  const emailNotifications = useAuthStore((s) => s.user?.isEmailNotification ?? false);
  const { mutate: updateEmailNotifications } = useUpdateEmailNotifications();

  return (
    <PageContainer size="form">
      <PageHeader title={t("notifications.settings")} back={{ href: "/notifications", label: t("tabs.notifications") }} />
      {isError ? (
        <ErrorState title={t("notifications.settingsLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : (
        <>
          <SettingsGroup title={t("notifications.push.title")} note={t("notifications.push.note")}>
            {isPending ? (
              <SettingsRowSkeleton hasSwitch />
            ) : (
              <SettingsRow
                icon={BellRing}
                tone="blue"
                label={t("notifications.push.all")}
                right={<Switch aria-label={t("notifications.push.all")} checked={settings.push} onCheckedChange={(value) => updateSetting({ key: "push", value })} />}
              />
            )}
            <BrowserPushRow />
          </SettingsGroup>

          <SettingsGroup title={t("notifications.categories.title")} note={t("notifications.categories.note")}>
            <SettingsRow
              icon={Building2}
              tone="blue"
              label={t("notifications.categories.account")}
              right={<Switch aria-label={t("notifications.categories.account")} checked disabled onCheckedChange={() => {}} />}
            />
            {CATEGORIES.map(({ key, icon, tone }) =>
              isPending ? (
                <SettingsRowSkeleton key={key} hasSwitch />
              ) : (
                <SettingsRow
                  key={key}
                  icon={icon}
                  tone={tone}
                  label={t(`notifications.categories.${key}`)}
                  right={<Switch aria-label={t(`notifications.categories.${key}`)} checked={settings.categories[key]} onCheckedChange={(value) => updateSetting({ key, value })} />}
                />
              ),
            )}
          </SettingsGroup>

          {canEditEmail && (
            <SettingsGroup title={t("notifications.email.title")}>
              <SettingsRow
                icon={Mail}
                tone="blue"
                label={t("account.emailNotifications")}
                right={<Switch aria-label={t("account.emailNotifications")} checked={emailNotifications} onCheckedChange={updateEmailNotifications} />}
              />
            </SettingsGroup>
          )}
        </>
      )}
    </PageContainer>
  );
}
