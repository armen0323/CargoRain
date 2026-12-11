"use client";

import { useQueryClient } from "@tanstack/react-query";
import { MonitorSmartphone } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Button, SettingsRow, useToast } from "@/components/ui";
import { refreshNotificationSettings } from "@/features/notifications/hooks/useNotifications";
import { allowPushHere, getPushAvailability, type PushAvailability } from "@/features/notifications/push";
import { useSettingsStore } from "@/store/settings.store";

type BrowserPushState = PushAvailability | "allowed";

const noSubscribe = () => () => {};
// Read from the browser on every render (the permission changes after a prompt); "unavailable" while prerendering
const readState = (): BrowserPushState => {
  const availability = getPushAvailability();
  return availability === "available" && Notification.permission === "granted" ? "allowed" : availability;
};

// Whether this browser can get the pushes: allowed, not asked yet (an "Allow" button),
// blocked in the browser's settings, or not supported. The in-app on/off switch is
// the `push` setting itself; this row only deals with the browser's permission.
export function BrowserPushRow() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const setNotificationStatus = useSettingsStore((s) => s.setNotificationStatus);
  const [isPending, setIsPending] = useState(false);
  const state = useSyncExternalStore<BrowserPushState>(noSubscribe, readState, () => "unavailable");

  const allow = async () => {
    setIsPending(true);
    try {
      const permission = await allowPushHere();
      setNotificationStatus(permission === "granted" ? "granted" : "denied");
      if (permission === "denied") toast.show({ variant: "warning", label: t("notifications.push.blocked"), description: t("notifications.push.blockedDesc") });
    } catch {
      toast.show({ variant: "danger", label: t("notifications.push.registerFailed") });
    } finally {
      setIsPending(false);
      refreshNotificationSettings(queryClient);
    }
  };

  const value = {
    allowed: t("notifications.push.allowed"),
    available: undefined,
    blocked: t("notifications.push.blocked"),
    unavailable: t("notifications.push.unavailable"),
  }[state];

  return (
    <SettingsRow
      icon={MonitorSmartphone}
      tone="violet"
      label={t("notifications.push.thisBrowser")}
      value={value}
      right={
        state === "available" ? (
          <Button variant="secondary" size="xs" isLoading={isPending} onClick={allow}>
            {t("notifications.push.allow")}
          </Button>
        ) : (
          <span aria-hidden />
        )
      }
    />
  );
}
