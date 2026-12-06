import { companyService } from "@/services/company.service";
import { useSettingsStore } from "@/store/settings.store";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const PAGE_SIZE = 20;
const DEBOUNCE_MS = 350;
// The API rejects shorter queries (400)
export const MIN_SEARCH_LENGTH = 2;

export const companySearchQueryKey = ["company", "search"] as const;

// Searches as the user types, once they pause; nothing is sent below 2 characters
const useCompanySearch = (text: string) => {
  const locale = useSettingsStore((s) => s.locale);
  const [query, setQuery] = useState(text.trim());

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const enabled = query.length >= MIN_SEARCH_LENGTH;
  const result = useInfiniteQuery<PaginatedResponse<CompanySearchResult>, ApiError>({
    queryKey: [...companySearchQueryKey, query, locale],
    queryFn: ({ pageParam }) =>
      companyService.search({
        query: query.slice(0, 100),
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    enabled,
    // Keeps the last results on screen while the next query loads
    placeholderData: keepPreviousData,
  });

  return {
    ...result,
    // Still typing: the shown results are for an older query
    isDebouncing: text.trim() !== query,
    hasQuery: enabled,
  };
};

export default useCompanySearch;
