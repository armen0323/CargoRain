"use client";

import { BellRing, Moon, Sparkles, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CardTitle, IconBadge, Skeleton, Surface, Switch, type IconTone } from "@/components/ui";
import { useNotificationSettings, useUpdateNotificationSetting } from "@/features/notifications/hooks/useNotifications";
import Link from "@/i18next/navigation";

// Beside the list on wide screens: the two switches people look for (all pushes,
// matches), with the rest one link away, and when pushes stay quiet. Smaller screens
// have the gear in the header. If the settings don't load, only the link is left
export function NotificationSettingsCard() {
  const { t } = useTranslation();
  const { data: settings, isPending } = useNotificationSettings();
  const { mutate: updateSetting } = useUpdateNotificationSetting();

  const row = (icon: LucideIcon, tone: IconTone, title: string, hint: string, checked: boolean | undefined, key: NotificationSettingKey | "push") =>
    (isPending || checked != null) && (
      <div className="flex items-center gap-3">
        <IconBadge icon={icon} tone={tone} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted">{hint}</p>
        </div>
        {checked == null ? (
          <Skeleton className="h-6 w-12 rounded-full" />
        ) : (
          <Switch aria-label={title} checked={checked} onCheckedChange={(value) => updateSetting({ key, value })} />
        )}
      </div>
    );

  return (
    <aside className="flex flex-col gap-3">
      <Surface padding="lg" className="flex flex-col gap-4">
        <CardTitle as="h2">{t("notifications.categories.title")}</CardTitle>
        {row(BellRing, "blue", t("notifications.push.title"), t("web.notificationsPage.pushHint"), settings?.push, "push")}
        {row(Sparkles, "violet", t("web.notificationsPage.matching"), t("web.notificationsPage.matchingHint"), settings?.categories.matching, "matching")}
        <Link href="/notifications/settings" className="w-fit text-sm font-semibold text-accent-strong hover:underline">
          {t("web.notificationsPage.allSettings")}
        </Link>
      </Surface>
      <Surface variant="tint" className="flex gap-3">
        <Moon size={18} aria-hidden className="mt-0.5 shrink-0 text-accent-strong" />
        <p className="text-sm">{t("web.notificationsPage.quietHours")}</p>
      </Surface>
    </aside>
  );
}
