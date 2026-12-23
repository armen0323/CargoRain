"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ErrorState, NotFoundState } from "@/components/ui";
import { NotificationItem, NotificationItemSkeleton } from "@/features/notifications/components/notification-item";
import { useMarkNotificationRead, useNotification } from "@/features/notifications/hooks/useNotifications";
import { getNotificationHref } from "@/features/notifications/notification-target";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { useRouter } from "@/i18next/navigation";

// Where a tapped push (or a push toast's "Open") lands: marks the notification
// read (PATCH /notification/read/{id}) and goes on to the screen it is about. One
// with no screen on the web (a ticket, a type added later) is shown here instead.
export default function NotificationRedirectPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const id = String(useParams<{ id: string }>().id ?? "");
  const { data: notification, error, isError, refetch, isRefetching } = useNotification(id);
  const { mutate: markRead } = useMarkNotificationRead();
  const handled = useRef(false);
  const href = notification ? getNotificationHref(notification.data) : null;

  useEffect(() => {
    if (!notification || handled.current) return;
    handled.current = true;
    if (notification.read !== true) markRead(notification.id);
    if (href) router.replace(href);
  }, [notification, href, markRead, router]);

  const back = { href: "/notifications", label: t("tabs.notifications") };
  return (
    <PageContainer>
      <PageHeader title={t("tabs.notifications")} back={back} />
      {isError && isNotFoundError(error) ? (
        <NotFoundState title={t("notifications.notFound")} description={t("notifications.notFoundDesc")} />
      ) : isError ? (
        <ErrorState title={t("notifications.notFound")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : notification && !href ? (
        <NotificationItem notification={{ ...notification, read: true }} onOpen={() => {}} isExpanded />
      ) : (
        <div aria-busy>
          <NotificationItemSkeleton hasDelete={false} />
        </div>
      )}
    </PageContainer>
  );
}
