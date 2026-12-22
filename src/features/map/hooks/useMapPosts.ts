import { useEffect, useMemo } from "react";
import useCargoBoard from "@/features/board/hooks/useCargoBoard";
import useTruckBoard from "@/features/truck/hooks/useTruckBoard";
import { getCargoLocations } from "@/helpers/utils/cargo-format";
import type { NamedPlace } from "./usePlacePoints";

// Loaded without scrolling, so the map isn't half empty; the list's end loads the rest
const AUTO_PAGES = 5;

export type MapPost = { id: string; from: NamedPlace; to?: NamedPlace } & ({ kind: "cargo"; cargo: Cargo } | { kind: "truck"; truck: Truck });

const usePages = (query: Pick<ReturnType<typeof useCargoBoard>, "hasNextPage" | "isFetchingNextPage" | "isFetchNextPageError" | "fetchNextPage">, pages: number) => {
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query;
  useEffect(() => {
    if (pages > 0 && pages < AUTO_PAGES && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) fetchNextPage();
  }, [pages, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);
};

// The board's loads / free trucks as the map needs them: where each starts and goes
export const useMapLoads = (filters: CargoBoardFilters) => {
  const query = useCargoBoard(filters);
  usePages(query, query.data?.pages.length ?? 0);
  const posts = useMemo<MapPost[]>(
    () =>
      (query.data?.pages.flatMap((page) => page.data) ?? []).flatMap((cargo) => {
        const { pickUp, delivery } = getCargoLocations(cargo);
        return pickUp ? [{ kind: "cargo" as const, id: cargo.id, cargo, from: pickUp, to: delivery }] : [];
      }),
    [query.data],
  );
  return { ...query, posts, total: query.data?.pages[0]?.pagination.total };
};

export const useMapTrucks = (filters: TruckBoardFilters) => {
  const query = useTruckBoard(filters);
  usePages(query as unknown as Parameters<typeof usePages>[0], query.data?.pages.length ?? 0);
  const posts = useMemo<MapPost[]>(
    () => (query.data?.pages.flatMap((page) => page.data) ?? []).map((truck) => ({ kind: "truck" as const, id: truck.id, truck, from: truck.from, to: truck.destinations[0] })),
    [query.data],
  );
  return { ...query, posts, total: query.data?.pages[0]?.pagination.total };
};
