import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { useOwnListId } from "@/features/favorites/hooks/useFavoriteCargos";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLoadAllPages } from "./useLoadAllPages";

const PAGE_SIZE = 50;

// GET /truck/favorites (combo companies' Favorites → Trucks), the whole list
const useFavoriteTrucks = (enabled = true) => {
  const locale = useSettingsStore((s) => s.locale);
  const addedBy = useOwnListId();
  const query = useInfiniteQuery<PaginatedResponse<FavoriteTruck>, ApiError>({
    queryKey: [...truckQueryKey, "favorites", locale, addedBy ?? "all"],
    queryFn: ({ pageParam }) => truckService.getFavorites({ page: pageParam as number, limit: PAGE_SIZE, addedBy }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    enabled,
  });
  useLoadAllPages(query);
  return query;
};

export default useFavoriteTrucks;
