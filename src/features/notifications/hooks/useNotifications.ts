import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { notificationService } from "@/services/notification.service";
import { useAuthStore } from "@/store/auth.store";
import { useSettingsStore } from "@/store/settings.store";
import { type InfiniteData, type QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";

const PAGE_SIZE = 20;

type NotificationsData = InfiniteData<PaginatedResponse<AppNotification>>;
type Snapshot = [readonly unknown[], unknown][];

export const notificationsQueryKey = ["notifications"] as const;
// Kept apart from the list key: list updaters run over every query under it
export const unreadCountQueryKey = ["notification-unread-count"] as const;
const settingsQueryKey = ["notification-settings"] as const;

export type NotificationFilter = "all" | "unread";

// GET /notification/all, newest first. Titles come in the request language
export const useNotifications = (filter: NotificationFilter = "all") => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<AppNotification>, ApiError>({
    queryKey: [...notificationsQueryKey, filter, locale],
    queryFn: ({ pageParam }) => notificationService.getAll({ page: pageParam as number, limit: PAGE_SIZE, ...(filter === "unread" && { unread: true }) }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

// GET /notification/{id}: a push tap opens it by id
export const useNotification = (id: string) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<AppNotification, ApiError>({ queryKey: ["notification", id, locale], queryFn: () => notificationService.getOne(id), enabled: !!id, retry: false });
};

// GET /notification/unread-count: the bell badge. Polls while the tab is open; pushes refresh it at once
export const useUnreadNotificationsCount = () => {
  const isSignedIn = useAuthStore((s) => !!s.accessToken);
  return useQuery<number, ApiError>({
    queryKey: unreadCountQueryKey,
    queryFn: () => notificationService.getUnreadCount(),
    enabled: isSignedIn,
    refetchInterval: 60_000,
    retry: false,
  }).data;
};

export const refreshNotifications = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: notificationsQueryKey });
  queryClient.invalidateQueries({ queryKey: unreadCountQueryKey });
};

// Applies a change to every cached page of every list, and returns what was there to roll back
const updateLists = (queryClient: QueryClient, update: (item: AppNotification) => AppNotification | null): Snapshot => {
  const previous: Snapshot = [...queryClient.getQueriesData({ queryKey: notificationsQueryKey }), ...queryClient.getQueriesData({ queryKey: unreadCountQueryKey })];
  queryClient.setQueriesData<NotificationsData>({ queryKey: notificationsQueryKey }, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((page) => ({ ...page, data: page.data.map(update).filter((item): item is AppNotification => item !== null) })),
        }
      : data,
  );
  return previous;
};

const findCached = (queryClient: QueryClient, id: string) =>
  queryClient
    .getQueriesData<NotificationsData>({ queryKey: notificationsQueryKey })
    .flatMap(([, data]) => data?.pages.flatMap((page) => page.data) ?? [])
    .find((item) => item.id === id);

const decrementUnread = (queryClient: QueryClient) => queryClient.setQueryData<number>(unreadCountQueryKey, (count) => (count ? count - 1 : count));

const restore = (queryClient: QueryClient, previous?: Snapshot) => previous?.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));

// PATCH /notification/read/{id}: quiet. The item and the badge update at once
export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string, { previous: Snapshot }>({
    mutationFn: (id) => notificationService.markRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationsQueryKey });
      const wasUnread = findCached(queryClient, id)?.read === false;
      const previous = updateLists(queryClient, (item) => (item.id === id ? { ...item, read: true } : item));
      if (wasUnread) decrementUnread(queryClient);
      return { previous };
    },
    onError: (_, __, context) => restore(queryClient, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: unreadCountQueryKey }),
  });
};

// PATCH /notification/read-all
export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  return useMutation<void, ApiError, void, { previous: Snapshot }>({
    mutationFn: () => notificationService.markAllRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationsQueryKey });
      const previous = updateLists(queryClient, (item) => ({ ...item, read: true }));
      queryClient.setQueryData<number>(unreadCountQueryKey, 0);
      return { previous };
    },
    onError: (error, _, context) => {
      restore(queryClient, context?.previous);
      toast.show({ variant: "danger", label: t("notifications.markAllReadFailed"), description: getApiErrorMessage(error, t) });
    },
    onSettled: () => refreshNotifications(queryClient),
  });
};

// DELETE /notification/{id}: the item leaves the list at once and comes back if the request fails
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, string, { previous: Snapshot }>({
    mutationFn: (id) => notificationService.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationsQueryKey });
      const wasUnread = findCached(queryClient, id)?.read === false;
      const previous = updateLists(queryClient, (item) => (item.id === id ? null : item));
      if (wasUnread) decrementUnread(queryClient);
      return { previous };
    },
    onSuccess: () => {
      toast.show({ variant: "success", label: t("notifications.deleted") });
    },
    onError: (error, _, context) => {
      restore(queryClient, context?.previous);
      toast.show({ variant: "danger", label: t("notifications.deleteFailed"), description: getApiErrorMessage(error, t) });
    },
    onSettled: () => refreshNotifications(queryClient),
  });
};

// GET /notification/settings
export const useNotificationSettings = () => useQuery<NotificationSettings, ApiError>({ queryKey: settingsQueryKey, queryFn: () => notificationService.getSettings() });

export const refreshNotificationSettings = (queryClient: QueryClient) => queryClient.invalidateQueries({ queryKey: settingsQueryKey });

// PATCH /notification/settings: `push` (all pushes) or one category. The switch flips at once
export const useUpdateNotificationSetting = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  return useMutation<NotificationSettings, ApiError, { key: NotificationSettingKey | "push"; value: boolean }, { previous?: NotificationSettings }>({
    mutationFn: ({ key, value }) => notificationService.updateSettings({ [key]: value }),
    onMutate: async ({ key, value }) => {
      await queryClient.cancelQueries({ queryKey: settingsQueryKey });
      const previous = queryClient.getQueryData<NotificationSettings>(settingsQueryKey);
      if (previous)
        queryClient.setQueryData<NotificationSettings>(
          settingsQueryKey,
          key === "push" ? { ...previous, push: value } : { ...previous, categories: { ...previous.categories, [key]: value } },
        );
      return { previous };
    },
    onSuccess: (settings) => queryClient.setQueryData(settingsQueryKey, settings),
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(settingsQueryKey, context.previous);
      toast.show({ variant: "danger", label: t("account.notificationsUpdateFailed"), description: getApiErrorMessage(error, t) });
    },
    // Turning matching off stops creating those notifications, so the list may change
    onSettled: () => refreshNotifications(queryClient),
  });
};
