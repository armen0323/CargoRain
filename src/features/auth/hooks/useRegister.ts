import { authservice } from "@/services/auth.service";
import { useMutation } from "@tanstack/react-query";

const useRegister = () => {
  return useMutation<{ message: string }, ApiError, RegisterPayload>({
    mutationFn: (payload) => authservice.register(payload),
  });
};

export default useRegister;
