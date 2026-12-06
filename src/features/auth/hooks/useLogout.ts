import { authservice } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const useLogout = () => {
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  return useMutation({
    // Revoke server-side, but always clear the local session even if the call fails (e.g. offline)
    mutationFn: () => authservice.logout().catch(() => undefined),
    onSettled: async () => {
      await logout();
      queryClient.clear();
    },
  });
};

export default useLogout;
