import { AxiosError, create } from "axios";
import { EndpointsEnum } from "../enums/endpoints.enum";
import { useAuthStore } from "../store/auth.store";
import { DEFAULT_LOCALE, getPathLocale } from "../i18next/locale";
import { BASE_URL, DEFAULT_HEADERS, REQUEST_TIMEOUT_MS } from "./const";

const AUTH_ENDPOINTS: string[] = [
  EndpointsEnum.login,
  EndpointsEnum.refreshToken,
  EndpointsEnum.register,
  EndpointsEnum.verifyOtp,
  EndpointsEnum.resendOtp,
  EndpointsEnum.forgotPassword,
  EndpointsEnum.verifyForgotOtp,
  EndpointsEnum.resetPassword,
  EndpointsEnum.acceptInvitation,
];

interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

export const api = create({
  baseURL: BASE_URL,
  headers: { ...DEFAULT_HEADERS },
  timeout: REQUEST_TIMEOUT_MS,
});

const refreshApi = create({
  baseURL: BASE_URL,
  headers: { ...DEFAULT_HEADERS },
  timeout: REQUEST_TIMEOUT_MS,
});

// The page's language, from the URL. The API localizes its messages via `lang-x` and names Armenian "arm", not "hy"
const API_LANGUAGES: Record<string, string> = { en: "en", ru: "ru", hy: "arm" };
const getApiLanguage = () => API_LANGUAGES[(typeof window !== "undefined" && getPathLocale(window.location.pathname)) || DEFAULT_LOCALE];

[api, refreshApi].forEach((instance) =>
  instance.interceptors.request.use((config) => {
    config.headers["lang-x"] = getApiLanguage();
    return config;
  }),
);

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (token) {
      prom.resolve(token);
    } else {
      prom.reject(error);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(async (config) => {
  const token = useAuthStore?.getState()?.accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // A 401 from login/refresh means bad credentials or a dead session — never try to refresh it
    const isAuthRequest = AUTH_ENDPOINTS.includes(originalRequest?.url);
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRequest) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      const { refreshToken, rehydrated } = useAuthStore.getState();

      // Nothing to refresh with — the session can't be recovered, log out
      if (rehydrated && !refreshToken) {
        await useAuthStore.getState().expireSession();
        return Promise.reject(error);
      }
      if (!rehydrated) {
        return Promise.reject(error);
      }

      isRefreshing = true;
      try {
        const response = await refreshApi.post<AuthTokens>(EndpointsEnum.refreshToken, { refreshToken });

        const { accessToken: token, refreshToken: newRefreshToken } = response.data;
        await useAuthStore.getState().setTokens(token, newRefreshToken);
        originalRequest.headers.Authorization = `Bearer ${token}`;
        processQueue(null, token);
        return api(originalRequest);
      } catch (err) {
        const status = err instanceof AxiosError ? err.response?.status : undefined;

        processQueue(err, null);
        // The server rejected the refresh token (expired/revoked/invalid) —
        // log out. Network errors and 5xx keep the session for a later retry.
        if (status && status >= 400 && status < 500) {
          await useAuthStore.getState().expireSession();
        }

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    } else if (error.response?.status === 500 || error.response?.status === 502) {
      // Handle gracefully (toast, retry, etc.)
    }
    return Promise.reject(error);
  },
);

export default api;
