import { BoardSort, DEFAULT_BOARD_SORT } from "@/consts";
import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 12;

// The filters sit right after "board" (see invalidateFavoriteBoards); the locale is in the
// key because the server names places in the request language, the sort because it sorts
export const truckBoardQueryKey = (filters: TruckBoardFilters, sort: BoardSort, locale: string) => [...truckQueryKey, "board", filters, sort, locale] as const;

// GET /truck/board: other companies' active trucks (customer and combo
// companies' Carriers board), with the active saved filter and the sort
const useTruckBoard = (filters: TruckBoardFilters = {}, sort: BoardSort = DEFAULT_BOARD_SORT) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Truck>, ApiError>({
    queryKey: truckBoardQueryKey(filters, sort, locale),
    queryFn: ({ pageParam }) => truckService.getBoard({ ...filters, sort, page: pageParam as number, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    // Coming back to the window must not move the list under the reader: new posts wait
    // behind the "N new loads" pill (useBoardLatest)
    refetchOnWindowFocus: false,
  });
};

export default useTruckBoard;
