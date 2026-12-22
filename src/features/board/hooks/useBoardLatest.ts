import { useQuery, useQueryClient } from "@tanstack/react-query";
import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { cargoService } from "@/services/cargo.service";
import { truckService } from "@/services/truck.service";
import type { BoardKind } from "@/store/board-filters.store";

const LATEST_LIMIT = 10;

interface BoardLatest {
  // The newest post when the board was opened (or the new ones were last shown)
  baseline: string;
  // Posted since
  freshIds: string[];
}

// Asks for the newest posts of the current filter every minute, so the list on screen
// never moves by itself: what's new waits behind the "↑ N new loads" pill
export const useBoardLatest = (board: BoardKind, filters: CargoBoardFilters | TruckBoardFilters) => {
  const queryClient = useQueryClient();
  const root = board === "truck" ? truckQueryKey : cargoQueryKey;
  const queryKey = [...root, "latest", filters];

  const { data } = useQuery<BoardLatest, ApiError>({
    queryKey,
    queryFn: async () => {
      const params = { page: 1, limit: LATEST_LIMIT, sort: "newest" as const };
      const posts: { id: string; createdAt: string }[] =
        board === "truck"
          ? (await truckService.getBoard({ ...(filters as TruckBoardFilters), ...params })).data
          : (await cargoService.getBoard({ ...(filters as CargoBoardFilters), ...params })).data;
      const baseline = queryClient.getQueryData<BoardLatest>(queryKey)?.baseline ?? posts.reduce((max, post) => (post.createdAt > max ? post.createdAt : max), "");
      return { baseline, freshIds: posts.filter((post) => post.createdAt > baseline).map((post) => post.id) };
    },
    retry: false,
    refetchInterval: 60_000,
  });

  // Loads the new posts into the list and starts counting from here
  const showLatest = () => {
    queryClient.removeQueries({ queryKey });
    queryClient.invalidateQueries({ queryKey: [...root, "board"] });
    queryClient.invalidateQueries({ queryKey });
  };

  return { freshIds: data?.freshIds, showLatest };
};
