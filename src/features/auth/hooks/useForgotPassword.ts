import { authservice } from "@/services/auth.service";
import { useMutation } from "@tanstack/react-query";

// Step 1 (and "resend code"): email the reset OTP
export const useForgotPassword = () => {
  return useMutation<{ message: string }, ApiError, { email: string }>({
    mutationFn: (payload) => authservice.forgotPassword(payload),
  });
};

// Step 2: exchange the OTP for a short-lived reset token
export const useVerifyForgotOtp = () => {
  return useMutation<{ message: string; resetToken: string }, ApiError, VerifyOtpPayload>({
    mutationFn: (payload) => authservice.verifyForgotOtp(payload),
  });
};

// Step 3: set the new password with the reset token
export const useResetPassword = () => {
  return useMutation<{ message: string }, ApiError, ResetPasswordPayload>({
    mutationFn: (payload) => authservice.resetPassword(payload),
  });
};
