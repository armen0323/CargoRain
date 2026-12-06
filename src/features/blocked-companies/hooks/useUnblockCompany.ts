import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { companyService } from "@/services/company.service";
import { InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { companySearchQueryKey } from "@/features/search-company/hooks/useCompanySearch";
import { useTranslation } from "react-i18next";
import { blockedCompaniesQueryKey } from "./useBlockedCompanies";

type BlockedData = InfiniteData<PaginatedResponse<BlockedCompany>>;

// The row leaves the list right away and comes back if the request fails
const useUnblockCompany = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = blockedCompaniesQueryKey;

  return useMutation<void, ApiError, string, { previous?: BlockedData }>({
    mutationFn: (id) => companyService.unblock(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<BlockedData>(key);
      if (previous) {
        queryClient.setQueryData<BlockedData>(key, {
          ...previous,
          pages: previous.pages.map((page) => ({
            ...page,
            data: page.data.filter((company) => company.id !== id),
          })),
        });
      }
      return { previous };
    },
    onSuccess: () => {
      toast.show({ variant: "success", label: t("company.unblocked") });
      // Its loads are back on the board
      queryClient.invalidateQueries({ queryKey: [...cargoQueryKey, "board"] });
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.show({
        variant: "danger",
        label: t("company.unblockFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
      // The company profile carries `isBlock`
      queryClient.invalidateQueries({ queryKey: ["company", "profile"] });
      // Search results carry `isBlockedByMe`
      queryClient.invalidateQueries({ queryKey: companySearchQueryKey });
    },
  });
};

export default useUnblockCompany;
