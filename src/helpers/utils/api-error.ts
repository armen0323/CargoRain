import { TFunction } from "i18next";

// Only the text the server actually sent (undefined for network failures)
export const getServerErrorMessage = (error: ApiError) => {
  if (!error.status || !error.error) return undefined;
  return Array.isArray(error.error) ? error.error.join("\n") : error.error;
};

// Fallback user-facing message for an ApiError: network failure, else the server's own text
export const getApiErrorMessage = (error: ApiError, t: TFunction) => {
  if (error.isTimeout) {
    return t("common.timeoutError");
  }
  if (!error.status) {
    return t("common.networkError");
  }
  // Raw server text here is e.g. "Access token required" — not meant for users
  if (error.status === 401) {
    return t("common.sessionExpired");
  }
  if (Array.isArray(error.error)) {
    return error.error.join("\n");
  }
  return error.error || t("common.error");
};

// /geo/* errors: rate limit (300/min) and the map service being down have their own text
export const getGeoErrorMessage = (error: ApiError, t: TFunction) => {
  if (error.status === 429) return t("load.geoTooManyRequests");
  if (error.status === 503) return t("load.geoUnavailable");
  return getApiErrorMessage(error, t);
};

// A GET by id that can never succeed: 404 (gone, or not visible to this
// account) or 400 (the id in the link isn't a valid GUID, e.g. a typo).
// Detail pages show NotFoundState for these instead of the raw server text.
export const isNotFoundError = (error: ApiError | null | undefined) => error?.status === 404 || error?.status === 400;
