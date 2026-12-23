import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { companyService } from "@/services/company.service";
import { type InfiniteData, type QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { favoriteCompaniesQueryKey, invalidateFavoriteBoards } from "./useFavoriteCompanies";

type FavoritesData = InfiniteData<PaginatedResponse<FavoriteCompany>>;

const UNDO_MS = 8000;

// The card leaves the list right away and comes back if the request fails. The toast offers Undo
const useRemoveFavoriteCompany = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = favoriteCompaniesQueryKey;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: key });
    // The profile heart carries `isFavorite`
    queryClient.invalidateQueries({ queryKey: ["company", "profile"] });
    invalidateFavoriteBoards(queryClient);
  };
  const showError = (error: ApiError) => toast.show({ variant: "danger", label: t("company.favoriteFailed"), description: getApiErrorMessage(error, t) });

  const { mutate: undo } = useMutation<void, ApiError, string>({
    mutationFn: (id) => companyService.setFavorite(id, true),
    onError: showError,
    onSettled: refresh,
  });

  return useMutation<void, ApiError, string, { previous: [QueryKey, FavoritesData | undefined][] }>({
    mutationFn: (id) => companyService.setFavorite(id, false),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<FavoritesData>({ queryKey: key });
      queryClient.setQueriesData<FavoritesData>(
        { queryKey: key },
        (data) => data && { ...data, pages: data.pages.map((page) => ({ ...page, data: page.data.filter((company) => company.id !== id) })) },
      );
      return { previous };
    },
    onSuccess: (_, id) => {
      toast.show({
        variant: "success",
        label: t("company.favoriteRemoved"),
        duration: UNDO_MS,
        action: { label: t("web.favoritesPage.undo"), onClick: () => undo(id) },
      });
    },
    onError: (error, _, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      showError(error);
    },
    onSettled: refresh,
  });
};

export default useRemoveFavoriteCompany;
