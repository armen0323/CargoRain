import { livePolling, type LiveOptions } from "@/helpers/utils/live-polling";
import { cargoService } from "@/services/cargo.service";
import { useSettingsStore } from "@/store/settings.store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cargoQueryKey } from "./useAddCargo";

export const cargoDetailsKey = (id: string, locale: string) => [...cargoQueryKey, "details", id, locale] as const;

// GET /cargo/{id}. Place names come in the request language, so the locale is in the key.
// 404 (gone, or not visible to this account) and 400 (not a GUID) are final — don't retry them
// `live`: keep it fresh while its page is open
export const useCargoDetails = (id: string, live?: LiveOptions) => {
  const locale = useSettingsStore((s) => s.locale);
  return useQuery<CargoDetails, ApiError>({
    queryKey: cargoDetailsKey(id, locale),
    queryFn: () => cargoService.getCargo(id),
    enabled: !!id,
    refetchInterval: livePolling(live),
    retry: (count, error) => error.status !== 404 && error.status !== 400 && count < 2,
  });
};

// Heart toggle, applied optimistically and rolled back on failure
export const useToggleFavorite = (id: string) => {
  const queryClient = useQueryClient();
  const locale = useSettingsStore((s) => s.locale);
  const { toast } = useToast();
  const { t } = useTranslation();
  const key = cargoDetailsKey(id, locale);

  return useMutation<void, ApiError, boolean, { previous?: CargoDetails }>({
    mutationFn: (isFavorite) => cargoService.setFavorite(id, isFavorite),
    onMutate: async (isFavorite) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<CargoDetails>(key);
      if (previous) queryClient.setQueryData(key, { ...previous, isFavorite });
      return { previous };
    },
    onSuccess: (_, isFavorite) => {
      toast.show({
        variant: "success",
        label: t(isFavorite ? "load.favoriteAdded" : "load.favoriteRemoved"),
      });
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.show({
        variant: "danger",
        label: t("load.favoriteFailed"),
        // 403 ACCOUNT_NOT_APPROVED: favorites open up once an admin approves the company
        description: error.status === 403 ? t("load.favoriteNeedsApproval") : getApiErrorMessage(error, t),
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [...cargoQueryKey, "favorites"] });
      // The same load cached in other languages: mark stale, don't refetch now
      queryClient.invalidateQueries({
        queryKey: [...cargoQueryKey, "details", id],
        refetchType: "none",
      });
    },
  });
};
