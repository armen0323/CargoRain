import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 12;

export const truckBoardQueryKey = (locale: string) => [...truckQueryKey, "board", locale] as const;

// GET /truck/board: other companies' active trucks (customer and combo
// companies' Carriers board), newest first
const useTruckBoard = () => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Truck>, ApiError>({
    queryKey: truckBoardQueryKey(locale),
    queryFn: ({ pageParam }) => truckService.getBoard({ page: pageParam as number, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

export default useTruckBoard;
