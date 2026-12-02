import { createJSONStorage, type StateStorage } from "zustand/middleware";

// Web replacement for the mobile MMKV / SecureStore adapters. Everything
// persists to localStorage; on the server (SSR) a no-op storage is used so
// stores can be imported from any module without touching `window`.
const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const getBrowserStorage = (): StateStorage =>
  typeof window === "undefined" ? noopStorage : window.localStorage;

export const localJSONStorage = createJSONStorage(getBrowserStorage);

export const resetLocalStorage = () => {
  if (typeof window !== "undefined") window.localStorage.clear();
};
