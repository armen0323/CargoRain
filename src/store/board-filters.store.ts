import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BoardSort, boardSortOptions, DEFAULT_BOARD_SORT } from "../consts";
import { defaultFilterValues, FILTER_BOUNDS, isEmptyFilter, isSameFilter } from "../helpers/utils/board-filters";
import { localJSONStorage } from "../helpers/utils/zustant-storage";

// Keeps the chip row short; the oldest filter drops off first
const MAX_SAVED_FILTERS = 10;

// Which board a filter belongs to: the cargo board (loads) or the carrier board
// (free trucks). Combo companies see both, each with its own filters and sort
export type BoardKind = "cargo" | "truck";

interface BoardFilters {
  savedFilters: SavedFilter[];
  activeFilterId: string | null; // null = "All", no filter
  sort: BoardSort;
}

const emptyBoard = (): BoardFilters => ({ savedFilters: [], activeFilterId: null, sort: DEFAULT_BOARD_SORT });

interface BoardFiltersState {
  boards: Record<BoardKind, BoardFilters>;

  addFilter: (board: BoardKind, values: BoardFilterValues) => string;
  updateFilter: (board: BoardKind, id: string, values: BoardFilterValues) => void;
  removeFilter: (board: BoardKind, id: string) => void;
  setActiveFilter: (board: BoardKind, id: string | null) => void;
  // Adds the filter (or reuses an identical one) and makes it active
  saveFilter: (board: BoardKind, values: BoardFilterValues) => void;
  setSort: (board: BoardKind, sort: BoardSort) => void;
  // Narrows the board without a new chip: changes the active filter in place, or
  // saves a new one when none is active (Board quick chips and day)
  patchActiveFilter: (board: BoardKind, values: Partial<BoardFilterValues>) => void;
}

// Saved Board filters per board, persisted in localStorage (browser only, no
// backend endpoint yet). Mobile: store/board-filters.store.ts
export const useBoardFiltersStore = create<BoardFiltersState>()(
  persist(
    (set, get) => {
      const patch = (board: BoardKind, fn: (b: BoardFilters) => Partial<BoardFilters>) =>
        set((state) => ({ boards: { ...state.boards, [board]: { ...state.boards[board], ...fn(state.boards[board]) } } }));

      return {
        boards: { cargo: emptyBoard(), truck: emptyBoard() },

        addFilter: (board, values) => {
          const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          patch(board, (b) => ({ savedFilters: [{ id, createdAt: new Date().toISOString(), values }, ...b.savedFilters].slice(0, MAX_SAVED_FILTERS) }));
          return id;
        },
        updateFilter: (board, id, values) => patch(board, (b) => ({ savedFilters: b.savedFilters.map((f) => (f.id === id ? { ...f, values } : f)) })),
        removeFilter: (board, id) =>
          patch(board, (b) => ({ savedFilters: b.savedFilters.filter((f) => f.id !== id), activeFilterId: b.activeFilterId === id ? null : b.activeFilterId })),
        setActiveFilter: (board, activeFilterId) => patch(board, () => ({ activeFilterId })),
        setSort: (board, sort) => patch(board, () => ({ sort })),
        patchActiveFilter: (board, values) => {
          const { savedFilters, activeFilterId } = get().boards[board];
          const active = savedFilters.find((f) => f.id === activeFilterId);
          if (!active) return get().saveFilter(board, { ...defaultFilterValues(), ...values });
          const next = { ...active.values, ...values };
          if (isEmptyFilter(next)) return get().removeFilter(board, active.id);
          get().updateFilter(board, active.id, next);
        },
        saveFilter: (board, values) => {
          // Nothing narrows the board → just show everything
          if (isEmptyFilter(values)) return patch(board, () => ({ activeFilterId: null }));
          const existing = get().boards[board].savedFilters.find((f) => isSameFilter(f.values, values));
          const id = existing?.id ?? get().addFilter(board, values);
          patch(board, () => ({ activeFilterId: id }));
        },
      };
    },
    {
      name: "board-filters",
      storage: localJSONStorage,
      // v1: sort values became the API's (`priceHigh` → `price_desc`); an old
      // value sent as-is would get a 400 from GET /cargo/board.
      // v2: the price slider's max dropped from 1,000,000 to 100,000; saved
      // prices are clamped into the new bounds so the slider can show them.
      // v3: filters are kept per board; the ones saved before were the cargo board's
      version: 3,
      migrate: (persisted, version) => {
        const state = persisted as Partial<BoardFilters> & { sort?: string; boards?: Record<BoardKind, BoardFilters> };
        if (version < 1) {
          const renamed: Record<string, BoardSort> = { priceHigh: "price_desc", priceLow: "price_asc" };
          state.sort = renamed[state.sort ?? ""] ?? state.sort;
          if (!boardSortOptions.some((o) => o.value === state.sort)) state.sort = DEFAULT_BOARD_SORT;
        }
        if (version < 2) {
          const [min, max] = FILTER_BOUNDS.price;
          const clamp = (n: number) => Math.min(Math.max(n, min), max);
          state.savedFilters = state.savedFilters?.map((f) => ({ ...f, values: { ...f.values, price: [clamp(f.values.price[0]), clamp(f.values.price[1])] } }));
        }
        if (version < 3) {
          const cargo: BoardFilters = {
            savedFilters: state.savedFilters ?? [],
            activeFilterId: state.activeFilterId ?? null,
            sort: (state.sort as BoardSort | undefined) ?? DEFAULT_BOARD_SORT,
          };
          return { boards: { cargo, truck: emptyBoard() } } as BoardFiltersState;
        }
        return state as unknown as BoardFiltersState;
      },
    },
  ),
);

// One board's saved filters, active filter and sort
export const useBoardFilters = (board: BoardKind) => useBoardFiltersStore((s) => s.boards[board]);

// The values of the board's active saved filter, or undefined for "All".
// A filter saved before a field existed gets that field's default
export const useActiveFilterValues = (board: BoardKind) =>
  useBoardFiltersStore((s) => {
    const { savedFilters, activeFilterId } = s.boards[board];
    return savedFilters.find((f) => f.id === activeFilterId)?.values;
  });
