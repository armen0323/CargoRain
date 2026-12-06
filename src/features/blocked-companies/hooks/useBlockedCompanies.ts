import { companyService } from "@/services/company.service";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 20;

export const blockedCompaniesQueryKey = ["company", "blocked"] as const;

const useBlockedCompanies = () =>
  useInfiniteQuery<PaginatedResponse<BlockedCompany>, ApiError>({
    queryKey: blockedCompaniesQueryKey,
    queryFn: ({ pageParam }) =>
      companyService.getBlocked({
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });

export default useBlockedCompanies;
