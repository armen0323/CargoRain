import { cargoQueryKey } from "@/features/freight/hooks/useAddCargo";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cargoService } from "@/services/cargo.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";

// Owner actions on a load from My Shipments. Both refresh every cargo query
// (My Shipments, Board, details): never assume a change landed without the response
export const useSetCargoStatus = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, { id: string; status: CargoStatus }>({
    mutationFn: ({ id, status }) => cargoService.setStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cargoQueryKey });
      toast.show({ variant: "success", label: t("myShipments.statusUpdated") });
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t("myShipments.statusUpdateFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export const useDeleteCargo = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => cargoService.deleteCargo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cargoQueryKey });
      toast.show({ variant: "success", label: t("myShipments.loadDeleted") });
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t("myShipments.deleteFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};
