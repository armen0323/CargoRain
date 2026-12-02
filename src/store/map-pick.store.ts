import { create } from "zustand";

// Hands a point picked on the map back to the screen that opened the picker.
// In memory only — a callback can't be persisted, and a stale request is useless anyway.
interface MapPickRequest {
  title: string;
  initial?: PlaceLocation;
  onPick: (place: PlaceLocation) => void;
}

interface MapPickState {
  request: MapPickRequest | null;
  setRequest: (request: MapPickRequest | null) => void;
}

export const useMapPickStore = create<MapPickState>()((set) => ({
  request: null,
  setRequest: (request) => set({ request }),
}));
