import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cargoService } from "@/services/cargo.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { refreshCargoLists } from "./useAddCargo";
import { useRouter } from "@/i18next/navigation";

// PUT /cargo/{id} with only the changed fields; refreshes My Shipments before
// going back (the Board and details refetch in the background)
const useEditCargo = (id: string) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, EditCargoPayload>({
    mutationFn: (payload) => cargoService.updateCargo(id, payload),
    onSuccess: async () => {
      await refreshCargoLists(queryClient);
      toast.show({ variant: "success", label: t("load.freightUpdated") });
      router.push(`/freight/${id}`);
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t("load.updateFreightFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export default useEditCargo;
