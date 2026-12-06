import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { truckService } from "@/services/truck.service";
import { useOwnListId } from "@/features/favorites/hooks/useFavoriteCargos";
import { useSettingsStore } from "@/store/settings.store";
import { type InfiniteData, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";

const PAGE_SIZE = 12;

type FavoritesData = InfiniteData<PaginatedResponse<FavoriteTruck>>;

export const favoriteTrucksQueryKey = (locale: string) => [...truckQueryKey, "favorites", locale] as const;

// GET /truck/favorites (customer and combo companies' Favorites → Trucks)
const useFavoriteTrucks = () => {
  const locale = useSettingsStore((s) => s.locale);
  const addedBy = useOwnListId();
  return useInfiniteQuery<PaginatedResponse<FavoriteTruck>, ApiError>({
    queryKey: [...favoriteTrucksQueryKey(locale), addedBy ?? "all"],
    queryFn: ({ pageParam }) => truckService.getFavorites({ page: pageParam as number, limit: PAGE_SIZE, addedBy }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

// Takes a truck out of favorites: the card leaves the list right away and
// comes back if the request fails
export const useRemoveFavoriteTruck = () => {
  const queryClient = useQueryClient();
  const locale = useSettingsStore((s) => s.locale);
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = favoriteTrucksQueryKey(locale);

  return useMutation<void, ApiError, string, { previous: [readonly unknown[], FavoritesData | undefined][] }>({
    mutationFn: (id) => truckService.setFavorite(id, false),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<FavoritesData>({ queryKey: key });
      queryClient.setQueriesData<FavoritesData>({ queryKey: key }, (data) =>
        data ? { ...data, pages: data.pages.map((page) => ({ ...page, data: page.data.filter((truck) => truck.id !== id) })) } : data,
      );
      return { previous };
    },
    onSuccess: () => {
      toast.show({ variant: "success", label: t("load.favoriteRemoved") });
    },
    onError: (error, _, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      toast.show({ variant: "danger", label: t("load.favoriteFailed"), description: getApiErrorMessage(error, t) });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [...truckQueryKey, "favorites"] });
    },
  });
};

export default useFavoriteTrucks;
