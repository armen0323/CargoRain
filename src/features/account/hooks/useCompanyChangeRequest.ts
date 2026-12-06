import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { companyChangeService } from "@/services/company-change.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";

export const companyChangeQueryKey = ["company-change-request"] as const;

// The open change request, or null when there is none
export const useCurrentCompanyChange = (enabled = true) =>
  useQuery<CompanyChangeRequest | null, ApiError>({
    queryKey: companyChangeQueryKey,
    queryFn: () => companyChangeService.getCurrent(),
    enabled,
  });

export const useCreateCompanyChange = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<CompanyChangeRequest, ApiError, CreateCompanyChangePayload>({
    mutationFn: (payload) => companyChangeService.create(payload),
    // Awaited so the sheet stays in its sending state until the ticket
    // is refetched and its status card is on screen
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: companyChangeQueryKey });
      toast.show({
        variant: "success",
        label: t("account.changeRequestSent"),
        description: t("account.changeRequestSentDesc"),
      });
    },
    onError: (error) => {
      // Another device may have opened one meanwhile — show it
      if (error.status === 409) {
        queryClient.invalidateQueries({ queryKey: companyChangeQueryKey });
      }
      toast.show({
        variant: "danger",
        label: t("account.changeRequestFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export const useCancelCompanyChange = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, void>({
    mutationFn: () => companyChangeService.cancelCurrent(),
    onSuccess: () => {
      queryClient.setQueryData(companyChangeQueryKey, null);
      toast.show({ variant: "default", label: t("account.changeRequestCancelled") });
    },
    onError: (error) => {
      // 404: it's already closed — just refresh what we show
      queryClient.invalidateQueries({ queryKey: companyChangeQueryKey });
      if (error.status === 404) return;
      toast.show({
        variant: "danger",
        label: t("account.cancelChangeRequestFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};
