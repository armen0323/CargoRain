import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { authservice } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useMutation } from "@tanstack/react-query";
import { TFunction } from "i18next";

const useLogin = () => {
  const login = useAuthStore((s) => s.login);

  return useMutation<LoginResult, ApiError, LoginPayload>({
    mutationFn: (payload) => authservice.login(payload),
    // An invited member has no session yet — they set a password first
    onSuccess: (result) => {
      if (!isPasswordChangeRequired(result)) return login(result);
    },
  });
};

export const isPasswordChangeRequired = (result: LoginResult): result is PasswordChangeRequiredResponse =>
  "passwordChangeRequired" in result && result.passwordChangeRequired === true;

// Maps a login failure to a localized, user-facing message
export const getLoginErrorMessage = (error: ApiError, t: TFunction) => {
  if (error.status === 401 || error.status === 404) {
    return t("auth.invalidCredentials");
  }
  return getApiErrorMessage(error, t);
};

export default useLogin;
