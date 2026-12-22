import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { isFirstPageOnly, livePolling, type LiveOptions } from "@/helpers/utils/live-polling";
import { cargoService } from "@/services/cargo.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 10;

// Under `cargoQueryKey`, so posting a load or changing its status refreshes
// the list. The locale is in the key: the server names places in the request language
export const myCargosQueryKey = (status: CargoStatus | undefined, locale: string) => [...cargoQueryKey, "mine", status ?? "all", locale] as const;

// Not for carriers: they post trucks, and the API answers them 403
const useMyCargos = (status?: CargoStatus, live?: LiveOptions) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<MyCargo>, ApiError>({
    queryKey: myCargosQueryKey(status, locale),
    queryFn: ({ pageParam }) =>
      cargoService.getMyCargos({
        page: pageParam as number,
        limit: PAGE_SIZE,
        status,
      }),
    initialPageParam: 1,
    refetchInterval: livePolling(live, isFirstPageOnly),
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

export default useMyCargos;
