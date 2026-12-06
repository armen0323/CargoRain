import { companyService } from "@/services/company.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

const PAGE_SIZE = 10;

// Under [company, profile, id]: block and favorite changes update it in every language
export const companyProfileKey = (id: string) => ["company", "profile", id] as const;

// GET /company/{id}. Place names come in the request language, so the locale is
// in the key. 404 (gone) and 400 (not a company id) are final: no retry
export const useCompanyProfile = (id?: string) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<CompanyProfile, ApiError>({
    queryKey: [...companyProfileKey(id ?? ""), locale],
    queryFn: () => companyService.getProfile(id!),
    enabled: !!id,
    retry: (count, error) => error.status !== 404 && error.status !== 400 && count < 2,
  });
};

// GET /company/{id}/active-loads: the profile's "Show all"
export const useCompanyActiveLoads = (id?: string) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Cargo>, ApiError>({
    queryKey: [...companyProfileKey(id ?? ""), "active-loads", locale],
    queryFn: ({ pageParam }) =>
      companyService.getActiveLoads(id!, {
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    enabled: !!id,
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

// GET /company/{id}/active-trucks: the profile's "Show all" for trucks
export const useCompanyActiveTrucks = (id?: string) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Truck>, ApiError>({
    queryKey: [...companyProfileKey(id ?? ""), "active-trucks", locale],
    queryFn: ({ pageParam }) => companyService.getActiveTrucks(id!, { page: pageParam as number, limit: PAGE_SIZE }),
    enabled: !!id,
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
};

// GET /company/{id}/reviews: the profile's "Show all"
export const useCompanyReviews = (id?: string) =>
  useInfiniteQuery<PaginatedResponse<CompanyReview>, ApiError>({
    queryKey: [...companyProfileKey(id ?? ""), "reviews"],
    queryFn: ({ pageParam }) =>
      companyService.getReviews(id!, {
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    enabled: !!id,
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
  });
