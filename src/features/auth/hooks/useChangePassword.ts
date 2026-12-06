import { authservice } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation } from "@tanstack/react-query";

// Changes the password in one step. The old tokens are revoked, so the new
// pair from the response must be saved before any other request goes out.
export const useChangePassword = () => {
  const setTokens = useAuthStore((s) => s.setTokens);

  return useMutation<ChangePasswordResponse, ApiError, ChangePasswordPayload>({
    mutationFn: (payload) => authservice.changePassword(payload),
    onSuccess: ({ accessToken, refreshToken }) => setTokens(accessToken, refreshToken),
  });
};
