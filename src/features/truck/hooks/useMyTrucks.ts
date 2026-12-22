import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { isFirstPageOnly, livePolling, type LiveOptions } from "@/helpers/utils/live-polling";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 12;

// Under `truckQueryKey`, so posting, editing or deleting a truck refreshes the list.
// The locale is in the key: the server names places in the request language
export const myTrucksQueryKey = (status: TruckStatus | undefined, locale: string) => [...truckQueryKey, "mine", status ?? "all", locale] as const;

// GET /truck/my-trucks: the company's own posts in every status, newest first (or only `status`)
const useMyTrucks = (status?: TruckStatus, live?: LiveOptions) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Truck>, ApiError>({
    queryKey: myTrucksQueryKey(status, locale),
    queryFn: ({ pageParam }) => truckService.getMyTrucks({ page: pageParam as number, limit: PAGE_SIZE, status }),
    initialPageParam: 1,
    refetchInterval: livePolling(live, isFirstPageOnly),
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

export default useMyTrucks;
