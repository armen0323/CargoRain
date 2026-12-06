import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { profileService } from "@/services/profile.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { profileQueryKey } from "./useProfile";

// Flips the switch immediately, then rolls back with a toast if the server rejects it
const useUpdateEmailNotifications = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useTranslation();

  const applyValue = (isEmailNotification: boolean) => {
    const { user, setUser } = useAuthStore.getState();
    if (user) setUser({ ...user, isEmailNotification });
    queryClient.setQueryData<User>(profileQueryKey, (profile) => (profile ? { ...profile, isEmailNotification } : profile));
  };

  return useMutation<void, ApiError, boolean, { previous: boolean }>({
    mutationFn: (value) => profileService.updateEmailNotifications(value),
    onMutate: async (value) => {
      await queryClient.cancelQueries({ queryKey: profileQueryKey });
      const previous = !value;
      applyValue(value);
      return { previous };
    },
    onError: (error, _value, context) => {
      if (context) applyValue(context.previous);
      toast.show({
        variant: "danger",
        label: t("account.notificationsUpdateFailed"),
        description: getApiErrorMessage(error, t),
      });
    },
  });
};

export default useUpdateEmailNotifications;
