import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";
import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cargoService } from "@/services/cargo.service";
import { truckService } from "@/services/truck.service";

export type FavoriteKind = "loads" | "trucks";
type FavoritesData = InfiniteData<PaginatedResponse<{ id: string }>>;

const UNDO_MS = 8000;

// Takes posts out of favorites: they leave the list right away and come back if the
// request fails. The toast offers Undo, which saves them again
const useRemoveFavorites = (kind: FavoriteKind) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  const root = kind === "loads" ? cargoQueryKey : truckQueryKey;
  const key = [...root, "favorites"];
  const setFavorites = async (ids: string[], isFavorite: boolean) => {
    await Promise.all(ids.map((id) => (kind === "loads" ? cargoService.setFavorite(id, isFavorite) : truckService.setFavorite(id, isFavorite))));
  };
  const refresh = (ids: string[]) => {
    queryClient.invalidateQueries({ queryKey: key });
    // The details still hold the old heart: mark stale, so it is right next time they open
    ids.forEach((id) => queryClient.invalidateQueries({ queryKey: [...root, "details", id], refetchType: "none" }));
  };
  const showError = (error: ApiError) => toast.show({ variant: "danger", label: t("load.favoriteFailed"), description: getApiErrorMessage(error, t) });

  const { mutate: undo } = useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => setFavorites(ids, true),
    onError: showError,
    onSettled: (_, __, ids) => refresh(ids),
  });

  return useMutation<void, ApiError, string[], { previous: [readonly unknown[], FavoritesData | undefined][] }>({
    mutationFn: (ids) => setFavorites(ids, false),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<FavoritesData>({ queryKey: key });
      queryClient.setQueriesData<FavoritesData>({ queryKey: key }, (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                data: page.data.filter((post) => !ids.includes(post.id)),
                pagination: { ...page.pagination, total: Math.max(0, page.pagination.total - ids.length) },
              })),
            }
          : data,
      );
      return { previous };
    },
    onSuccess: (_, ids) => {
      toast.show({ variant: "success", label: t("load.favoriteRemoved"), duration: UNDO_MS, action: { label: t("web.favoritesPage.undo"), onClick: () => undo(ids) } });
    },
    onError: (error, _, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      showError(error);
    },
    onSettled: (_, __, ids) => refresh(ids),
  });
};

export default useRemoveFavorites;
