import { companyService } from "@/services/company.service";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 20;

export const favoriteCompaniesQueryKey = ["company", "favorites"] as const;

const useFavoriteCompanies = () =>
  useInfiniteQuery<PaginatedResponse<FavoriteCompany>, ApiError>({
    queryKey: favoriteCompaniesQueryKey,
    queryFn: ({ pageParam }) =>
      companyService.getFavorites({
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });

export default useFavoriteCompanies;
