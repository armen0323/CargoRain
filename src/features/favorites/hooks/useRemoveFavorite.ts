import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cargoService } from "@/services/cargo.service";
import { useSettingsStore } from "@/store/settings.store";
import { InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { favoriteCargosQueryKey } from "./useFavoriteCargos";

type FavoritesData = InfiniteData<PaginatedResponse<FavoriteCargo>>;

// Un-hearts a load from the Favorites list: the card leaves the list right
// away and comes back if the request fails
const useRemoveFavorite = () => {
  const queryClient = useQueryClient();
  const locale = useSettingsStore((s) => s.locale);
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = favoriteCargosQueryKey(locale);

  return useMutation<void, ApiError, string, { previous: [readonly unknown[], FavoritesData | undefined][] }>({
    mutationFn: (id) => cargoService.setFavorite(id, false),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<FavoritesData>({
        queryKey: key,
      });
      queryClient.setQueriesData<FavoritesData>({ queryKey: key }, (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                data: page.data.filter((cargo) => cargo.id !== id),
              })),
            }
          : data,
      );
      return { previous };
    },
    onSuccess: () => {
      toast.show({ variant: "success", label: t("load.favoriteRemoved") });
    },
    onError: (error, _, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      toast.show({
        variant: "danger",
        label: t("load.favoriteFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
    onSettled: (_, __, id) => {
      queryClient.invalidateQueries({
        queryKey: [...cargoQueryKey, "favorites"],
      });
      // The load's details still say it's a favorite: mark stale, so its
      // heart is right next time it opens
      queryClient.invalidateQueries({
        queryKey: [...cargoQueryKey, "details", id],
        refetchType: "none",
      });
    },
  });
};

export default useRemoveFavorite;
