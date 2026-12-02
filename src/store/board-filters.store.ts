import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BoardSort, boardSortOptions, DEFAULT_BOARD_SORT } from "../consts";
import {
  FILTER_BOUNDS,
  isEmptyFilter,
  isSameFilter,
} from "../helpers/utils/board-filters";
import { localJSONStorage } from "../helpers/utils/zustant-storage";

// Keeps the chip row short; the oldest filter drops off first
const MAX_SAVED_FILTERS = 10;

interface BoardFiltersState {
  savedFilters: SavedFilter[];
  activeFilterId: string | null; // null = "All", no filter
  sort: BoardSort;

  addFilter: (values: BoardFilterValues) => string;
  updateFilter: (id: string, values: BoardFilterValues) => void;
  removeFilter: (id: string) => void;
  setActiveFilter: (id: string | null) => void;
  // Adds the filter (or reuses an identical one) and makes it active
  saveFilter: (values: BoardFilterValues) => void;
  setSort: (sort: BoardSort) => void;
}

// Saved Board filters, persisted in localStorage (browser only, no backend endpoint yet)
export const useBoardFiltersStore = create<BoardFiltersState>()(
  persist(
    (set, get) => ({
      savedFilters: [],
      activeFilterId: null,
      sort: DEFAULT_BOARD_SORT,

      addFilter: (values) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        set((state) => ({
          savedFilters: [
            { id, createdAt: new Date().toISOString(), values },
            ...state.savedFilters,
          ].slice(0, MAX_SAVED_FILTERS),
        }));
        return id;
      },
      updateFilter: (id, values) =>
        set((state) => ({
          savedFilters: state.savedFilters.map((f) =>
            f.id === id ? { ...f, values } : f,
          ),
        })),
      removeFilter: (id) =>
        set((state) => ({
          savedFilters: state.savedFilters.filter((f) => f.id !== id),
          activeFilterId:
            state.activeFilterId === id ? null : state.activeFilterId,
        })),
      setActiveFilter: (activeFilterId) => set({ activeFilterId }),
      setSort: (sort) => set({ sort }),
      saveFilter: (values) => {
        // Nothing narrows the board → just show everything
        if (isEmptyFilter(values)) return set({ activeFilterId: null });
        const existing = get().savedFilters.find((f) =>
          isSameFilter(f.values, values),
        );
        set({ activeFilterId: existing?.id ?? get().addFilter(values) });
      },
    }),
    {
      name: "board-filters",
      storage: localJSONStorage,
      // v1: sort values became the API's (`priceHigh` → `price_desc`); an old
      // value sent as-is would get a 400 from GET /cargo/board.
      // v2: the price slider's max dropped from 1,000,000 to 100,000; saved
      // prices are clamped into the new bounds so the slider can show them
      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as Partial<BoardFiltersState> & {
          sort?: string;
        };
        if (version < 1) {
          const renamed: Record<string, BoardSort> = {
            priceHigh: "price_desc",
            priceLow: "price_asc",
          };
          state.sort = renamed[state.sort ?? ""] ?? state.sort;
          if (!boardSortOptions.some((o) => o.value === state.sort)) {
            state.sort = DEFAULT_BOARD_SORT;
          }
        }
        if (version < 2) {
          const [min, max] = FILTER_BOUNDS.price;
          const clamp = (n: number) => Math.min(Math.max(n, min), max);
          state.savedFilters = state.savedFilters?.map((f) => ({
            ...f,
            values: {
              ...f.values,
              price: [clamp(f.values.price[0]), clamp(f.values.price[1])],
            },
          }));
        }
        return state as BoardFiltersState;
      },
    },
  ),
);

// The values of the active saved filter, or undefined for "All"
export const useActiveFilterValues = () =>
  useBoardFiltersStore(
    (s) => s.savedFilters.find((f) => f.id === s.activeFilterId)?.values,
  );
