import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { truckService } from "@/services/truck.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";

export const truckQueryKey = ["truck"] as const;

const useAddTruck = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<{ id: string }, ApiError, AddTruckPayload>({
    mutationFn: (payload) => truckService.addTruck(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: truckQueryKey });
      toast.show({ variant: "success", label: t("truck.truckAdded") });
      router.push("/my-shipments");
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t("truck.addTruckFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export default useAddTruck;
