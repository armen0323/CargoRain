"use client";

import { Bell, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Separator, SettingsRow, Switch } from "@/components/ui";
import useUpdateEmailNotifications from "@/features/account/hooks/useUpdateEmailNotifications";
import { useNotificationSettings, useUpdateNotificationSetting } from "@/features/notifications/hooks/useNotifications";
import { useAccountRole } from "@/features/team/hooks/useTeam";
import { isBusinessAccount } from "@/features/team/permissions";
import { useAuthStore } from "@/store/auth.store";
import { BrowserPushRow } from "./browser-push-row";

// Account's notification switches (mobile: features/account/components/manage-notifications): email (the
// business account's only), every push, and this browser's permission. Rendered inside a SettingsGroup
export function NotificationRows() {
  const { t } = useTranslation();
  const canEditEmail = isBusinessAccount(useAccountRole());
  const isEmailOn = useAuthStore((s) => s.user?.isEmailNotification ?? false);
  const { mutate: updateEmail } = useUpdateEmailNotifications();
  const { data: settings } = useNotificationSettings();
  const { mutate: updateSetting } = useUpdateNotificationSetting();
  return (
    <>
      {canEditEmail && (
        <>
          <SettingsRow
            icon={Mail}
            tone="blue"
            label={t("account.emailNotifications")}
            right={<Switch aria-label={t("account.emailNotifications")} checked={isEmailOn} onCheckedChange={updateEmail} />}
          />
          <Separator className="mx-4 w-auto" />
        </>
      )}
      <SettingsRow
        icon={Bell}
        tone="pink"
        label={t("account.pushNotifications")}
        right={
          <Switch aria-label={t("account.pushNotifications")} checked={!!settings?.push} disabled={!settings} onCheckedChange={(value) => updateSetting({ key: "push", value })} />
        }
      />
      <Separator className="mx-4 w-auto" />
      <BrowserPushRow />
    </>
  );
}
