"use client";

import { ArrowUp, Bell, CheckCheck, Settings } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FilterChips } from "@/components/cargo";
import { PageContainer, PageHeader, RevealToolbar } from "@/components/layout/app-shell";
import { Button, ButtonLink, ConfirmDialog, CountBadge, EmptyState, ErrorState, IconBadge, InfiniteLoader, Surface, Tabs, ToneDot, Tooltip } from "@/components/ui";
import { AUTO_PAGES } from "@/features/board/components/cargo-board";
import { NotificationItem, NotificationItemSkeleton } from "@/features/notifications/components/notification-item";
import { NotificationSettingsCard } from "@/features/notifications/components/notification-settings-card";
import {
  type NotificationFilter,
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationsCount,
} from "@/features/notifications/hooks/useNotifications";
import { getNotificationKind, isNotificationKind, type NotificationKind } from "@/features/notifications/notification-kind";
import { useIsOnScreen, useIsScrolledFar, useScrollMemory } from "@/helpers/hooks/useListScroll";
import { useNow } from "@/helpers/hooks/useNow";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { daysFrom } from "@/helpers/utils/days";
import { usePathname, useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";
import { cn } from "@/helpers/utils/cn";

const DAY_GROUPS = ["today", "yesterday", "earlier"] as const;
const ITEM_PATHS = ["/freight/", "/truck/", "/account-info"];

// Mobile: app/(activity)/notifications.tsx (mock data there). The signed-in person's
// notifications from GET /notification/all, newest first, under Today / Yesterday /
// Earlier. All / Unread is the API's filter; loads / trucks / account is worked out here
// over the loaded pages (the API has no such filter), so those chips carry no counts.
// Both live in the URL (?view=unread&kind=loads), so Back keeps them.
export default function NotificationsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const now = useNow();
  const hasTools = FEATURES.notificationTools;
  const view: NotificationFilter = hasTools && searchParams.get("view") === "unread" ? "unread" : "all";
  const kindParam = hasTools ? searchParams.get("kind") : null;
  const kind = isNotificationKind(kindParam) ? kindParam : undefined;

  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useNotifications(view);
  const unreadCount = useUnreadNotificationsCount() ?? 0;
  const { mutate: markRead } = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotification = useDeleteNotification();
  const [deleting, setDeleting] = useState<AppNotification | null>(null);
  // Pages can overlap when notifications arrive meanwhile
  const notifications = useMemo(() => [...new Map((data?.pages.flatMap((page) => page.data) ?? []).map((item) => [item.id, item])).values()], [data]);
  const shown = kind ? notifications.filter((item) => getNotificationKind(item) === kind) : notifications;
  useScrollMemory({ key: "notifications.scrollY", itemPath: ITEM_PATHS, isReady: shown.length > 0 });

  const filterRef = useRef<HTMLDivElement>(null);
  const isFilterVisible = useIsOnScreen(filterRef);
  const isFar = useIsScrolledFar();

  const setQuery = (changes: { view?: string; kind?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    if (!isFilterVisible) window.scrollTo({ top: 0 });
  };
  const open = (notification: AppNotification) => {
    if (notification.read === false) markRead(notification.id);
  };

  const tabs = (
    <Tabs
      aria-label={t("tabs.notifications")}
      value={view}
      onValueChange={(next: NotificationFilter) => setQuery({ view: next === "unread" ? next : undefined })}
      items={[
        { value: "all", label: t("notifications.all") },
        {
          value: "unread",
          label: (
            <>
              {t("notifications.unreadTab")}
              <CountBadge count={unreadCount} tone="accent" />
            </>
          ),
        },
      ]}
      fullWidth
      className="md:w-auto"
    />
  );
  const chips = (isSingleLine: boolean) => (
    <FilterChips<NotificationKind>
      label={t("common.filters")}
      items={[
        { label: t("web.notificationsPage.allKinds") },
        { value: "loads", label: t("load.cargoBoard"), tone: "blue" },
        { value: "trucks", label: t("tabs.trucks"), tone: "violet" },
        { value: "offers", label: t("offers.title"), tone: "teal" },
        { value: "account", label: t("web.notificationsPage.account"), tone: "green" },
      ]}
      value={kind}
      onChange={(next) => setQuery({ kind: next })}
      isSingleLine={isSingleLine}
    />
  );

  const groupOf = (item: AppNotification) => {
    const days = daysFrom(now ?? 0, item.createdAt);
    return days >= 0 ? "today" : days === -1 ? "yesterday" : "earlier";
  };
  const emptyIcon = <IconBadge icon={Bell} tone="blue" size="xl" />;
  const list = () => {
    if (isPending || now == null)
      return (
        <div className="flex flex-col gap-2.5" aria-busy>
          {Array.from({ length: 5 }, (_, i) => (
            <NotificationItemSkeleton key={i} />
          ))}
        </div>
      );
    if (isError && !notifications.length)
      return <ErrorState title={t("notifications.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    if (!shown.length && !hasNextPage) {
      if (kind && notifications.length)
        return (
          <EmptyState
            icon={emptyIcon}
            title={t("web.notificationsPage.emptyKindTitle")}
            action={
              <Button variant="secondary" onClick={() => setQuery({ kind: undefined })}>
                {t("web.shipmentsPage.showAll")}
              </Button>
            }
          />
        );
      return view === "unread" ? (
        <EmptyState icon={emptyIcon} title={t("notifications.noUnreadTitle")} description={t("notifications.noUnreadDesc")} />
      ) : (
        <EmptyState
          icon={emptyIcon}
          title={t("notifications.emptyTitle")}
          description={t("notifications.emptyDesc")}
          action={<ButtonLink href="/board">{t("web.favoritesPage.goToBoard")}</ButtonLink>}
        />
      );
    }
    // One list, newest first; by day only beside the page's other tools
    if (!hasTools)
      return (
        <div className="flex flex-col gap-2.5">
          {shown.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} onOpen={open} onDelete={setDeleting} />
          ))}
          <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
        </div>
      );
    const groups = DAY_GROUPS.map((day) => ({ day, items: shown.filter((item) => groupOf(item) === day) })).filter((group) => group.items.length > 0);
    return (
      <div className="flex flex-col gap-6">
        {groups.map(({ day, items }, i) => (
          <section key={day} className="flex flex-col gap-2.5">
            <h2 className="text-lg font-semibold text-foreground">
              {t(`web.notificationsPage.${day}`)} {/* The last group may go on in a page that isn't loaded yet */}
              {!(hasNextPage && i === groups.length - 1) && <span className="font-normal text-muted tabular-nums">{items.length}</span>}
            </h2>
            {items.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} onOpen={open} onDelete={setDeleting} />
            ))}
          </section>
        ))}
        {/* A filter with nothing found yet keeps looking through older pages */}
        <InfiniteLoader
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          fetchNextPage={fetchNextPage}
          auto={!shown.length || (data?.pages.length ?? 0) < AUTO_PAGES}
        />
      </div>
    );
  };

  return (
    <PageContainer>
      <PageHeader
        title={t("tabs.notifications")}
        description={
          hasTools && unreadCount > 0 ? (
            <span className="inline-flex items-center gap-2">
              <ToneDot tone="blue" />
              {t("web.notificationsPage.newCount", { count: unreadCount })}
            </span>
          ) : undefined
        }
        actions={
          <>
            {unreadCount > 0 && (
              <Button variant="accent-soft" size="sm" aria-label={t("notifications.markAllRead")} isLoading={markAllRead.isPending} onClick={() => markAllRead.mutate()}>
                <CheckCheck size={16} aria-hidden />
                <span className="hidden sm:inline">{t("notifications.markAllRead")}</span>
              </Button>
            )}
            {hasTools && (
              <Tooltip content={t("notifications.settings")} side="bottom">
                <ButtonLink href="/notifications/settings" variant="tertiary" size="sm" isIconOnly aria-label={t("notifications.settings")}>
                  <Settings size={16} aria-hidden />
                </ButtonLink>
              </Tooltip>
            )}
          </>
        }
      />

      <div ref={filterRef}>
        {hasTools && (
          <Surface variant="tint" className="flex flex-col gap-3.5 md:flex-row md:flex-wrap md:items-center md:justify-between">
            <div className="flex">{tabs}</div>
            {notifications.length > 0 && chips(false)}
          </Surface>
        )}
      </div>

      <div>
        <RevealToolbar isShown={hasTools && !isFilterVisible && notifications.length > 0} label={t("common.filters")}>
          <div className="flex items-center gap-2">
            <div className="hidden shrink-0 @2xl:block">{tabs}</div>
            {chips(true)}
          </div>
        </RevealToolbar>
        <div className={cn("grid items-start gap-6", hasTools && "xl:grid-cols-[minmax(0,1fr)_20rem]")}>
          <div className="min-w-0">{list()}</div>
          {hasTools && (
            <>
              {" "}
              {/* Stays beside the list, under the bar that appears on scroll */}
              <div className="sticky top-24 hidden xl:block">
                <NotificationSettingsCard />
              </div>
            </>
          )}
        </div>
      </div>

      {isFar && (
        <Tooltip content={t("web.boardPage.backToTop")}>
          <Button
            variant="surface"
            size="sm"
            isIconOnly
            aria-label={t("web.boardPage.backToTop")}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed right-4 bottom-[calc(var(--mobile-tabbar-height)+1rem+env(safe-area-inset-bottom))] z-(--z-sidebar) lg:right-8 lg:bottom-8"
          >
            <ArrowUp size={18} aria-hidden />
          </Button>
        </Tooltip>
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
