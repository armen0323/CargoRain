import { AxiosError } from "axios";

// Normalizes axios errors to the backend's `{ error }` shape
export const toApiError = (error: unknown): ApiError | unknown => {
  if (error instanceof AxiosError) {
    return {
      status: error.response?.status,
      error: error.response?.data?.error ?? error.message,
      // No answer within REQUEST_TIMEOUT_MS (axios: ECONNABORTED, or ETIMEDOUT with clarifyTimeoutError)
      isTimeout: !error.response && (error.code === AxiosError.ECONNABORTED || error.code === AxiosError.ETIMEDOUT),
    } satisfies ApiError;
  }
  return error;
};
