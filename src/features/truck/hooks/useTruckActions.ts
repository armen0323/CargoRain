import { truckQueryKey } from "@/features/truck/hooks/useAddTruck";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { livePolling, type LiveOptions } from "@/helpers/utils/live-polling";
import { truckService } from "@/services/truck.service";
import { useSettingsStore } from "@/store/settings.store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";

// GET /truck/{id}. 404 (gone or not active) and 400 (not a UUID) are final: no retry
// `live`: keep it fresh while its page is open
export const useTruckDetails = (id?: string, live?: LiveOptions) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<TruckDetails, ApiError>({
    queryKey: [...truckQueryKey, "details", id ?? "", locale],
    queryFn: () => truckService.getTruck(id!),
    enabled: !!id,
    refetchInterval: livePolling(live),
    retry: (count, error) => error.status !== 404 && error.status !== 400 && count < 2,
  });
};

// PUT /truck/{id}; back to My Shipments afterwards
export const useEditTruck = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, { id: string; payload: EditTruckPayload }>({
    mutationFn: ({ id, payload }) => truckService.editTruck(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: truckQueryKey });
      toast.show({ variant: "success", label: t("truck.truckUpdated") });
      router.push("/my-shipments");
    },
    onError: (error) => {
      toast.show({ variant: "danger", label: t("truck.updateFailed"), description: getApiErrorMessage(error, t) });
    },
  });
};

// DELETE /truck/{id}: refreshes every truck list (mine, board, favorites)
export const useDeleteTruck = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => truckService.deleteTruck(id),
    onSuccess: (_, id) => {
      // The deleted post's own page is left right away: drop it instead of refetching it into a 404
      queryClient.removeQueries({ queryKey: [...truckQueryKey, "details", id] });
      queryClient.invalidateQueries({ queryKey: truckQueryKey, predicate: ({ queryKey }) => queryKey[1] !== "details" });
      toast.show({ variant: "success", label: t("truck.truckDeleted") });
    },
    onError: (error) => {
      toast.show({ variant: "danger", label: t("truck.deleteFailed"), description: getApiErrorMessage(error, t) });
    },
  });
};

// POST / DELETE /truck/favorite/{id} from the board's heart and the details page
export const useToggleTruckFavorite = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, { id: string; isFavorite: boolean }>({
    mutationFn: ({ id, isFavorite }) => truckService.setFavorite(id, isFavorite),
    onSuccess: (_, { id, isFavorite }) => {
      queryClient.invalidateQueries({ queryKey: [...truckQueryKey, "favorites"] });
      // The details page reads isFavorite from the post itself
      queryClient.invalidateQueries({ queryKey: [...truckQueryKey, "details", id] });
      toast.show({ variant: "success", label: t(isFavorite ? "load.favoriteAdded" : "load.favoriteRemoved") });
    },
    onError: (error) => {
      toast.show({ variant: "danger", label: t("load.favoriteFailed"), description: getApiErrorMessage(error, t) });
    },
  });
};
