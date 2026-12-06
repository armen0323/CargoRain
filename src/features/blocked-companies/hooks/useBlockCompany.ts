import { companyProfileKey } from "@/features/company/hooks/useCompanyProfile";
import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { companySearchQueryKey } from "@/features/search-company/hooks/useCompanySearch";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { companyService } from "@/services/company.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { favoriteCompaniesQueryKey } from "@/features/favorite-companies/hooks/useFavoriteCompanies";
import { blockedCompaniesQueryKey } from "./useBlockedCompanies";

type Snapshot = [readonly unknown[], CompanyProfile | undefined][];

// Blocks (or unblocks) a company from its profile. The profile's `isBlock`
// flips right away and flips back if the request fails
const useBlockCompany = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, { id: string; block: boolean }, { previous: Snapshot }>({
    mutationFn: ({ id, block }) => (block ? companyService.block(id) : companyService.unblock(id)),
    onMutate: async ({ id, block }) => {
      const key = companyProfileKey(id);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<CompanyProfile>({
        queryKey: key,
      });
      // A block also takes it out of every favorite list of our company
      queryClient.setQueriesData<CompanyProfile>({ queryKey: key }, (data) =>
        data && "companyName" in data
          ? {
              ...data,
              isBlock: block,
              isFavorite: block ? false : data.isFavorite,
            }
          : data,
      );
      return { previous };
    },
    onSuccess: (_, { block }) => {
      toast.show({
        variant: "success",
        label: t(block ? "company.blocked" : "company.unblocked"),
      });
    },
    onError: (error, { block }, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
      toast.show({
        variant: "danger",
        label: t(block ? "company.blockFailed" : "company.unblockFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
    onSettled: (_, __, { id }) => {
      queryClient.invalidateQueries({ queryKey: companyProfileKey(id) });
      queryClient.invalidateQueries({ queryKey: blockedCompaniesQueryKey });
      // A block takes it out of every favorite list of our company
      queryClient.invalidateQueries({ queryKey: favoriteCompaniesQueryKey });
      // Search results carry `isBlockedByMe`
      queryClient.invalidateQueries({ queryKey: companySearchQueryKey });
      // Its loads leave (or come back to) the board; a block also takes it
      // out of every favorite list
      queryClient.invalidateQueries({ queryKey: cargoQueryKey });
    },
  });
};

export default useBlockCompany;
