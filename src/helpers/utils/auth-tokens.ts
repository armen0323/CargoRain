// Web replacement for the mobile expo-secure-store token helpers.
// NOTE: localStorage is readable by any script on the page. Before
// production, consider moving the refresh token to an httpOnly cookie set by
// a Next.js route handler (see README → "Auth on the web").
const ACCESS_TOKEN = "accessToken";
const REFRESH_TOKEN = "refreshToken";

const storage = () => (typeof window === "undefined" ? null : window.localStorage);

export const saveTokens = async (accessToken: string, refreshToken: string | undefined) => {
  storage()?.setItem(ACCESS_TOKEN, accessToken);
  if (refreshToken) storage()?.setItem(REFRESH_TOKEN, refreshToken);
};

export const saveAccessToken = async (accessToken: string) => {
  storage()?.setItem(ACCESS_TOKEN, accessToken ?? "");
};

export const saveRefreshToken = async (refreshToken: string | undefined) => {
  if (refreshToken) storage()?.setItem(REFRESH_TOKEN, refreshToken);
};

export const getAccessToken = async () => storage()?.getItem(ACCESS_TOKEN) ?? null;
export const getRefreshToken = async () => storage()?.getItem(REFRESH_TOKEN) ?? null;

export const clearTokens = async () => {
  storage()?.removeItem(ACCESS_TOKEN);
  storage()?.removeItem(REFRESH_TOKEN);
};
