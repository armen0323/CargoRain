import { profileService } from "@/services/profile.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

// The server revokes all tokens, so on success the local session is cleared too
const useDeleteAccount = () => {
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, void>({
    mutationFn: () => profileService.deleteProfile(),
    onSuccess: async () => {
      await logout();
      queryClient.clear();
    },
  });
};

export default useDeleteAccount;
