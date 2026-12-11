import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { companyService } from "@/services/company.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { favoriteCompaniesQueryKey, invalidateFavoriteBoards } from "@/features/favorite-companies/hooks/useFavoriteCompanies";
import { companyProfileKey } from "./useCompanyProfile";

type Snapshot = [readonly unknown[], CompanyProfile | undefined][];

// Adds the company to / removes it from the signed-in person's favorites.
// The profile's heart flips right away and flips back if the request fails
const useToggleCompanyFavorite = (id: string) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = companyProfileKey(id);

  return useMutation<void, ApiError, boolean, { previous: Snapshot }>({
    mutationFn: (isFavorite) => companyService.setFavorite(id, isFavorite),
    onMutate: async (isFavorite) => {
      await queryClient.cancelQueries({ queryKey: key, exact: false });
      const previous = queryClient.getQueriesData<CompanyProfile>({
        queryKey: key,
      });
      queryClient.setQueriesData<CompanyProfile>({ queryKey: key }, (data) => (data && "companyName" in data ? { ...data, isFavorite } : data));
      return { previous };
    },
    onSuccess: (_, isFavorite) => {
      toast.show({
        variant: "success",
        label: t(isFavorite ? "company.favoriteAdded" : "company.favoriteRemoved"),
      });
    },
    onError: (error, _, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      toast.show({
        variant: "danger",
        label: t("company.favoriteFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: favoriteCompaniesQueryKey });
      invalidateFavoriteBoards(queryClient);
    },
  });
};

export default useToggleCompanyFavorite;
