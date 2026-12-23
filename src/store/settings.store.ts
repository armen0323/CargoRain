import { create } from "zustand";
import { persist } from "zustand/middleware";
import { localJSONStorage } from "../helpers/utils/zustant-storage";
export type NotificationStatus = "idle" | "granted" | "denied" | "unavailable";

interface SettingsState {
  rehydrated: boolean;
  notificationStatus: NotificationStatus;
  hasCompletedSetup: boolean;
  setNotificationStatus: (status: NotificationStatus) => void;

  setRehydrated: (rehydrated: boolean) => void;
  completeSetup: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      rehydrated: false,
      notificationStatus: "idle",
      hasCompletedSetup: false,

      setNotificationStatus: (notificationStatus) => set({ notificationStatus }),
      completeSetup: () => set({ hasCompletedSetup: true }),

      setRehydrated: (rehydrated) => {
        set({ rehydrated });
      },
    }),
    {
      // Mobile reused "auth-storage" here (MMKV vs SecureStore); on web both
      // stores share localStorage, so the key must differ
      name: "settings-storage",
      storage: localJSONStorage,
      // The language is in the URL; this also drops the one stored before
      partialize: ({ notificationStatus, hasCompletedSetup }) => ({ notificationStatus, hasCompletedSetup }),
      onRehydrateStorage: () => (state, error) => {
        if (error) console.error("rehydration error:", error);
        if (state) {
          state.setRehydrated(true);
        }
      },
    },
  ),
);
