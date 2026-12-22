import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { cargoService } from "@/services/cargo.service";
import { useAuthStore } from "@/store/auth.store";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLoadAllPages } from "./useLoadAllPages";

const PAGE_SIZE = 50;

// Under [cargo, favorites], which the heart toggle invalidates, so a load
// hearted or un-hearted on its details screen shows here right away.
// The locale is in the key: the server names places in the request language
export const favoriteCargosQueryKey = (locale: string) => [...cargoQueryKey, "favorites", locale] as const;

// The caller's own list: the heart adds to it and removes from it. Without
// `addedBy` the business account and admins would get every team member's
// list, the same load once per person. Undefined until the profile loads
export const useOwnListId = () =>
  useAuthStore((s) => {
    const account = s.user?.account;
    if (!account) return undefined;
    return "id" in account ? account.id : "business";
  });

// The whole list: see useLoadAllPages
const useFavoriteCargos = () => {
  const locale = useSettingsStore((s) => s.locale);
  const addedBy = useOwnListId();
  const query = useInfiniteQuery<PaginatedResponse<FavoriteCargo>, ApiError>({
    queryKey: [...favoriteCargosQueryKey(locale), addedBy ?? "all"],
    queryFn: ({ pageParam }) =>
      cargoService.getFavorites({
        page: pageParam as number,
        limit: PAGE_SIZE,
        addedBy,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
  useLoadAllPages(query);
  return query;
};

export default useFavoriteCargos;
