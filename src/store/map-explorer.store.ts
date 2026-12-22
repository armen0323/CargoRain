import { create } from "zustand";
import type { BoardKind } from "./board-filters.store";

interface MapExplorerValues {
  // null: the first one this company type can see
  board: BoardKind | null;
  pickup?: PlaceLocation;
  delivery?: PlaceLocation;
  selectedId: string | null; // the post whose route is on the map
  placeId: string | null; // the pin whose posts the list is narrowed to
}

interface MapExplorerState extends MapExplorerValues {
  set: (values: Partial<MapExplorerValues>) => void;
}

// What the Map page shows. In memory only, so coming back from a load finds the map as it was left
export const useMapExplorerStore = create<MapExplorerState>()((set) => ({
  board: null,
  selectedId: null,
  placeId: null,
  set: (values) => set(values),
}));
