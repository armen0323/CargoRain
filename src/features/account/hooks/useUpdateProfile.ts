import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { profileService } from "@/services/profile.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { profileQueryKey } from "./useProfile";

const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  return useMutation<void, ApiError, UpdateProfilePayload>({
    mutationFn: (payload) => profileService.updateProfile(payload),
    // Awaited so the mutation stays pending (Save disabled) until fresh data lands;
    // the profile query also syncs the stored user, updating every screen
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileQueryKey });
      toast.show({ variant: "success", label: t("account.profileUpdated") });
    },
    onError: (error) => {
      toast.show({
        variant: "danger",
        label: t("account.profileUpdateFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export default useUpdateProfile;
