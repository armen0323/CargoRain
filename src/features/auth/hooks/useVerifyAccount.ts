import { authservice } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation } from "@tanstack/react-query";

// Verifying the signup OTP returns a session, so a successful verify also signs the user in
export const useVerifyAccount = () => {
  const login = useAuthStore((s) => s.login);

  return useMutation<LoginResponse, ApiError, VerifyOtpPayload>({
    mutationFn: (payload) => authservice.verifyOtp(payload),
    onSuccess: (session) => login(session),
  });
};

export const useResendOtp = () => {
  return useMutation<{ message: string }, ApiError, { email: string }>({
    mutationFn: (payload) => authservice.resendOtp(payload),
  });
};
