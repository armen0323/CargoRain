"use client";

import { CheckCheck, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, ButtonLink, ConfirmDialog, EmptyState, ErrorState, InfiniteLoader, Tabs, Tooltip } from "@/components/ui";
import { NotificationItem, NotificationItemSkeleton } from "@/features/notifications/components/notification-item";
import {
  type NotificationFilter,
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationsCount,
} from "@/features/notifications/hooks/useNotifications";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// Mobile: app/(activity)/notifications.tsx (mock data there). The signed-in
// person's notifications from GET /notification/all, newest first; All / Unread
export default function NotificationsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useNotifications(filter);
  const unreadCount = useUnreadNotificationsCount() ?? 0;
  const { mutate: markRead } = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotification = useDeleteNotification();
  const [deleting, setDeleting] = useState<AppNotification | null>(null);
  // Pages can overlap when notifications arrive meanwhile
  const notifications = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
  }, [data]);

  const open = (notification: AppNotification, href: string | null) => {
    if (notification.read !== true) markRead(notification.id);
    if (href) router.push(href);
  };

  return (
    <PageContainer>
      <PageHeader
        title={t("tabs.notifications")}
        actions={
          <>
            <Button variant="secondary" size="sm" disabled={!unreadCount} isLoading={markAllRead.isPending} onClick={() => markAllRead.mutate()}>
              <CheckCheck size={16} aria-hidden />
              {t("notifications.markAllRead")}
            </Button>
            <Tooltip content={t("notifications.settings")} side="bottom">
              <ButtonLink href="/notifications/settings" variant="tertiary" size="sm" isIconOnly aria-label={t("notifications.settings")}>
                <Settings size={16} aria-hidden />
              </ButtonLink>
            </Tooltip>
          </>
        }
      />
      <Tabs
        aria-label={t("tabs.notifications")}
        className="self-start"
        value={filter}
        onValueChange={setFilter}
        items={[
          { value: "all", label: t("notifications.all") },
          { value: "unread", label: t("notifications.unreadTab"), count: unreadCount || undefined },
        ]}
      />
      {isPending ? (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <NotificationItemSkeleton key={i} />
          ))}
        </div>
      ) : isError && !notifications.length ? (
        <ErrorState title={t("notifications.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !notifications.length ? (
        filter === "unread" ? (
          <EmptyState title={t("notifications.noUnreadTitle")} description={t("notifications.noUnreadDesc")} />
        ) : (
          <EmptyState title={t("notifications.emptyTitle")} description={t("notifications.emptyDesc")} />
        )
      ) : (
        <div className="flex flex-col gap-3">
          {notifications.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} onOpen={open} onDelete={setDeleting} />
          ))}
          <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} />
        </div>
      )}
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("notifications.deleteTitle")}
        description={t("notifications.deleteDesc")}
        confirmLabel={t("notifications.delete")}
        isDestructive
        isPending={deleteNotification.isPending}
        onConfirm={() => deleting && deleteNotification.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
      />
    </PageContainer>
  );
}
