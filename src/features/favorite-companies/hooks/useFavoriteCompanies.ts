import { useLoadAllPages } from "@/features/favorites/hooks/useLoadAllPages";
import { companyService } from "@/services/company.service";
import { useInfiniteQuery, type QueryClient } from "@tanstack/react-query";
import { useOwnListId } from "@/features/favorites/hooks/useFavoriteCargos";

const PAGE_SIZE = 20;

export const favoriteCompaniesQueryKey = ["company", "favorites"] as const;

// The caller's own list, all of it (see useLoadAllPages): the one the profile's heart adds to
const useFavoriteCompanies = () => {
  const addedBy = useOwnListId();
  const query = useInfiniteQuery<PaginatedResponse<FavoriteCompany>, ApiError>({
    queryKey: [...favoriteCompaniesQueryKey, addedBy ?? "all"],
    queryFn: ({ pageParam }) =>
      companyService.getFavorites({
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

export default useFavoriteCompanies;

// A board filtered to favorite companies (favoriteCompanies=true) changes
// whenever a company is added to or removed from favorites: reload it
export const invalidateFavoriteBoards = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({
    predicate: ({ queryKey }) =>
      (queryKey[0] === "cargo" || queryKey[0] === "truck") && queryKey[1] === "board" && (queryKey[2] as { favoriteCompanies?: boolean } | undefined)?.favoriteCompanies === true,
  });
