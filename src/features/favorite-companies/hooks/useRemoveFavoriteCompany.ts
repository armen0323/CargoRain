import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { companyService } from "@/services/company.service";
import { InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { favoriteCompaniesQueryKey, invalidateFavoriteBoards } from "./useFavoriteCompanies";

type FavoritesData = InfiniteData<PaginatedResponse<FavoriteCompany>>;

// One mark: a company in a person's list. `addedBy` is left out for the
// caller's own list, else `business` or the member id whose list it's in
export interface FavoriteMark {
  id: string;
  memberId: string | null;
  addedBy?: string;
}

const sameMark = (company: FavoriteCompany, mark: FavoriteMark) => company.id === mark.id && (company.addedBy?.memberId ?? null) === mark.memberId;

// The row leaves the list right away and comes back if the request fails
const useRemoveFavoriteCompany = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = favoriteCompaniesQueryKey;

  return useMutation<void, ApiError, FavoriteMark, { previous?: FavoritesData }>({
    mutationFn: ({ id, addedBy }) => companyService.setFavorite(id, false, addedBy),
    onMutate: async (mark) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<FavoritesData>(key);
      if (previous) {
        queryClient.setQueryData<FavoritesData>(key, {
          ...previous,
          pages: previous.pages.map((page) => ({
            ...page,
            data: page.data.filter((company) => !sameMark(company, mark)),
          })),
        });
      }
      return { previous };
    },
    onSuccess: () => {
      toast.show({ variant: "success", label: t("company.favoriteRemoved") });
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.show({
        variant: "danger",
        label: t("company.favoriteFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
      // The profile heart carries `isFavorite`
      queryClient.invalidateQueries({ queryKey: ["company", "profile"] });
      invalidateFavoriteBoards(queryClient);
    },
  });
};

export default useRemoveFavoriteCompany;
