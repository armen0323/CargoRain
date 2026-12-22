import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LanguageCode } from "../features/preferences/languages";
import { localJSONStorage } from "../helpers/utils/zustant-storage";
export type NotificationStatus = "idle" | "granted" | "denied" | "unavailable";

interface SettingsState {
  rehydrated: boolean;
  locale: LanguageCode;
  notificationStatus: NotificationStatus;
  hasCompletedSetup: boolean;
  setNotificationStatus: (status: NotificationStatus) => void;

  setRehydrated: (rehydrated: boolean) => void;
  setLocale: (locale: LanguageCode) => void;
  completeSetup: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      rehydrated: false,
      locale: "en",
      notificationStatus: "idle",
      hasCompletedSetup: false,

      setNotificationStatus: (notificationStatus) => set({ notificationStatus }),
      completeSetup: () => set({ hasCompletedSetup: true }),

      setRehydrated: (rehydrated) => {
        set({ rehydrated });
      },
      setLocale: (locale) => {
        set({ locale });
      },
    }),
    {
      // Mobile reused "auth-storage" here (MMKV vs SecureStore); on web both
      // stores share localStorage, so the key must differ
      name: "settings-storage",
      storage: localJSONStorage,
      onRehydrateStorage: () => (state, error) => {
        if (error) console.error("rehydration error:", error);
        if (state) {
          state.setRehydrated(true);
        }
      },
    },
  ),
);
