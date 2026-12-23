import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cargoService } from "@/services/cargo.service";
import { QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { useRouter } from "@/i18next/navigation";

export const cargoQueryKey = ["cargo"] as const;

// After posting or editing a load: waits for My Shipments to refetch (also when
// it isn't on screen, e.g. combo's other page), so it shows the change as soon
// as the form closes; the Board and details are marked stale as usual.
// Awaited in onSuccess, so the submit button keeps its spinner until then
export const refreshCargoLists = async (queryClient: QueryClient) => {
  await queryClient.invalidateQueries({
    queryKey: [...cargoQueryKey, "mine"],
    refetchType: "all",
  });
  queryClient.invalidateQueries({ queryKey: cargoQueryKey });
};

const useAddCargo = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, AddCargoPayload>({
    mutationFn: (payload) => cargoService.addCargo(payload),
    onSuccess: async () => {
      await refreshCargoLists(queryClient);
      toast.show({ variant: "success", label: t("load.freightAdded") });
      router.push("/my-shipments");
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t("load.addFreightFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export default useAddCargo;
