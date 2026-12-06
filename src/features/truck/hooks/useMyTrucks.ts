import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 12;

// Under `truckQueryKey`, so posting, editing or deleting a truck refreshes the list.
// The locale is in the key: the server names places in the request language
export const myTrucksQueryKey = (locale: string) => [...truckQueryKey, "mine", locale] as const;

// GET /truck/my-trucks: the company's own posts in every status, newest first
const useMyTrucks = () => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Truck>, ApiError>({
    queryKey: myTrucksQueryKey(locale),
    queryFn: ({ pageParam }) => truckService.getMyTrucks({ page: pageParam as number, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

export default useMyTrucks;
