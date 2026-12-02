export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL!;

export const DEFAULT_HEADERS = {
  Accept: "*/*",
  "Content-Type": "application/json",
};

// Vector tiles + styles for MapLibre (no key or token). Labels follow the `lang` query param
export const MAP_TILES_URL = process.env.NEXT_PUBLIC_MAP_TILES_URL;
