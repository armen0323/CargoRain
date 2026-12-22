import { BoardSort, DEFAULT_BOARD_SORT } from "@/consts";
import { cargoService } from "@/services/cargo.service";
import { useSettingsStore } from "@/store/settings.store";
import { useInfiniteQuery } from "@tanstack/react-query";
import { cargoQueryKey } from "../../freight/hooks/useAddCargo";

const PAGE_SIZE = 10;

// Under `cargoQueryKey`, so posting a load refreshes the board.
// The locale is part of the key: the server names places in the request language.
// So is the sort: the server sorts, so a new order starts again from page 1
export const cargoBoardQueryKey = (filters: CargoBoardFilters, sort: BoardSort, locale: string) => [...cargoQueryKey, "board", filters, sort, locale] as const;

const useCargoBoard = (filters: CargoBoardFilters = {}, sort: BoardSort = DEFAULT_BOARD_SORT) => {
  const locale = useSettingsStore((s) => s.locale);
  return useInfiniteQuery<PaginatedResponse<Cargo>, ApiError>({
    queryKey: cargoBoardQueryKey(filters, sort, locale),
    queryFn: ({ pageParam }) =>
      cargoService.getBoard({
        ...filters,
        sort,
        page: pageParam as number,
        limit: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    // Coming back to the window must not move the list under the reader: new posts wait
    // behind the "N new loads" pill (useBoardLatest)
    refetchOnWindowFocus: false,
  });
};

export default useCargoBoard;
