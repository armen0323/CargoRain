import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveAccessToken,
  saveRefreshToken,
  saveTokens,
} from "../helpers/utils/auth-tokens";
import { localJSONStorage } from "../helpers/utils/zustant-storage";

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  rehydrated: boolean;

  setRehydrated: (rehydrated: boolean) => void;
  setTokens: (
    accessToken: string,
    refreshToken: string | undefined,
  ) => Promise<void>;
  setUser: (user: User | null) => Promise<void>;
  setAccessToken: (accessToken: string) => void;
  setRefreshToken: (refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  // Set when the session dies on its own (refresh impossible/rejected), so the
  // app can send the user to login; never persisted
  sessionExpired: boolean;
  expireSession: () => Promise<void>;
  clearSessionExpired: () => void;
  loadTokens: () => Promise<void>;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  login: (session: LoginResponse) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      showOnboarding: true,
      user: null,
      accessToken: null,
      refreshToken: null,
      rehydrated: false,
      pub: null,
      challenge: null,
      sign: null,

      setUser: async (user) => {
        set({ user });
      },
      setRehydrated: (rehydrated) => set({ rehydrated }),
      setIsAuthenticated: async (isAuthenticated) => {
        set({ isAuthenticated });
      },

      setAccessToken: async (accessToken) => {
        set({ accessToken });
        await saveAccessToken(accessToken);
      },

      setRefreshToken: async (refreshToken: string) => {
        set({ refreshToken });
        await saveRefreshToken(refreshToken);
      },

      logout: async () => {
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        });

        // await authservice.signOut();
        await clearTokens();
      },

      sessionExpired: false,
      expireSession: async () => {
        // Already logged out (e.g. several requests failed at once) — nothing to do
        if (!get().isAuthenticated && !get().accessToken) return;
        await get().logout();
        set({ sessionExpired: true });
      },
      clearSessionExpired: () => set({ sessionExpired: false }),

      // The API doesn't send the user with a session; GET /profile fills it in.
      // Clearing it keeps a previous account's data from showing meanwhile.
      login: async ({ accessToken, refreshToken, user }) => {
        set({ accessToken, refreshToken, user: user ?? null, isAuthenticated: true });
        await saveTokens(accessToken, refreshToken);
      },

      setTokens: async (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
        await saveTokens(accessToken, refreshToken || "");
      },

      loadTokens: async () => {
        const accessToken = await getAccessToken();
        const refreshToken = await getRefreshToken();
        set({
          accessToken,
          refreshToken,
        });
      },
    }),
    {
      name: "auth-storage",
      storage: localJSONStorage,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      partialize: ({ sessionExpired, rehydrated, ...rest }) => rest,
      onRehydrateStorage: () => (state, error) => {
        if (error) console.error("rehydration error:", error);
        if (state) {
          state.setRehydrated(true);
        }
      },
    },
  ),
);
