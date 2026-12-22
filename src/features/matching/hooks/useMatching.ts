import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { cargoService } from "@/services/cargo.service";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

const PAGE_SIZE = 10;
// The count on a card is a hint, not live data: refetch it at most once a minute
const COUNT_STALE_MS = 60_000;

const nextPage = ({ pagination }: PaginatedResponse<unknown>) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined);

// Under the truck keys (a new truck can fit) and keyed by locale (the server
// names places in the request language)
const matchingTrucksKey = (cargoId: string, locale: string) => [...truckQueryKey, "matching", cargoId, locale] as const;
const matchingLoadsKey = (truckId: string, locale: string) => [...cargoQueryKey, "matching", truckId, locale] as const;

// Trucks that fit one of my loads (GET /cargo/{id}/matching-trucks)
export const useMatchingTrucks = (cargoId: string) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Truck>, ApiError>({
    queryKey: [...matchingTrucksKey(cargoId, locale), "list"],
    queryFn: ({ pageParam }) =>
      cargoService.getMatchingTrucks(cargoId, {
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: !!cargoId,
  });
};

// Loads that fit one of my trucks (GET /truck/{id}/matching-loads)
export const useMatchingLoads = (truckId: string) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Cargo>, ApiError>({
    queryKey: [...matchingLoadsKey(truckId, locale), "list"],
    queryFn: ({ pageParam }) =>
      truckService.getMatchingLoads(truckId, {
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: !!truckId,
  });
};

// Just how many fit, for the "12 trucks fit" chip on a card: one item asked
// for, the total read from the pagination
export const useMatchingTrucksCount = (cargoId: string, enabled: boolean) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<number, ApiError>({
    queryKey: [...matchingTrucksKey(cargoId, locale), "count"],
    queryFn: async () => (await cargoService.getMatchingTrucks(cargoId, { page: 1, limit: 1 })).pagination.total,
    enabled,
    staleTime: COUNT_STALE_MS,
  });
};

export const useMatchingLoadsCount = (truckId: string, enabled: boolean) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<number, ApiError>({
    queryKey: [...matchingLoadsKey(truckId, locale), "count"],
    queryFn: async () => (await truckService.getMatchingLoads(truckId, { page: 1, limit: 1 })).pagination.total,
    enabled,
    staleTime: COUNT_STALE_MS,
  });
};
