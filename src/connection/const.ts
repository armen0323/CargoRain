// Set in .env.development / .env.local / the host's environment (see .env.example)
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "";
if (!BASE_URL && process.env.NODE_ENV !== "test") console.error("NEXT_PUBLIC_BASE_URL is not set: API requests will fail. See .env.example.");

export const DEFAULT_HEADERS = {
  Accept: "*/*",
  "Content-Type": "application/json",
};

// Vector tiles + styles for MapLibre (no key or token). Labels follow the `lang` query param
export const MAP_TILES_URL = process.env.NEXT_PUBLIC_MAP_TILES_URL;
