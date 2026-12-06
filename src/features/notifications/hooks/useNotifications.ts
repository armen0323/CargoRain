import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { notificationService } from "@/services/notification.service";
import { useSettingsStore } from "@/store/settings.store";
import { type InfiniteData, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";

const PAGE_SIZE = 20;

type NotificationsData = InfiniteData<PaginatedResponse<AppNotification>>;

export const notificationsQueryKey = ["notifications"] as const;

// GET /notification/all, newest first. Titles come in the request language
export const useNotifications = () => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<AppNotification>, ApiError>({
    queryKey: [...notificationsQueryKey, locale],
    queryFn: ({ pageParam }) => notificationService.getAll({ page: pageParam as number, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

// PATCH /notification/read/{id}: quiet, nothing to tell the user either way
export const useMarkNotificationRead = () => useMutation<void, ApiError, string>({ mutationFn: (id) => notificationService.markRead(id) });

// DELETE /notification/{id}: the item leaves the list at once and comes back if the request fails
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, string, { previous: [readonly unknown[], NotificationsData | undefined][] }>({
    mutationFn: (id) => notificationService.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationsQueryKey });
      const previous = queryClient.getQueriesData<NotificationsData>({ queryKey: notificationsQueryKey });
      queryClient.setQueriesData<NotificationsData>({ queryKey: notificationsQueryKey }, (data) =>
        data ? { ...data, pages: data.pages.map((page) => ({ ...page, data: page.data.filter((item) => item.id !== id) })) } : data,
      );
      return { previous };
    },
    onSuccess: () => {
      toast.show({ variant: "success", label: t("notifications.deleted") });
    },
    onError: (error, _, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      toast.show({ variant: "danger", label: t("notifications.deleteFailed"), description: getApiErrorMessage(error, t) });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationsQueryKey });
    },
  });
};
