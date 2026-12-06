"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ConfirmDialog, EmptyState, ErrorState, InfiniteLoader } from "@/components/ui";
import { NotificationItem, NotificationItemSkeleton } from "@/features/notifications/components/notification-item";
import { useDeleteNotification, useMarkNotificationRead, useNotifications } from "@/features/notifications/hooks/useNotifications";
import { getApiErrorMessage } from "@/helpers/utils/api-error";

// Mobile: app/(activity)/notifications.tsx (mock data there). The signed-in
// account's notifications from GET /notification/all, newest first
export default function NotificationsPage() {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useNotifications();
  const { mutate: markRead } = useMarkNotificationRead();
  const deleteNotification = useDeleteNotification();
  const [deleting, setDeleting] = useState<AppNotification | null>(null);
  // Pages can overlap when notifications arrive meanwhile
  const notifications = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
  }, [data]);

  return (
    <PageContainer>
      <PageHeader title={t("tabs.notifications")} />
      {isPending ? (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <NotificationItemSkeleton key={i} />
          ))}
        </div>
      ) : isError && !notifications.length ? (
        <ErrorState title={t("notifications.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />
      ) : !notifications.length ? (
        <EmptyState title={t("notifications.emptyTitle")} description={t("notifications.emptyDesc")} />
      ) : (
        <div className="flex flex-col gap-3">
          {notifications.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} onOpen={markRead} onDelete={setDeleting} />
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
