import { AxiosError } from "axios";

// Normalizes axios errors to the backend's `{ error }` shape
export const toApiError = (error: unknown): ApiError | unknown => {
  if (error instanceof AxiosError) {
    return {
      status: error.response?.status,
      error: error.response?.data?.error ?? error.message,
    } satisfies ApiError;
  }
  return error;
};
