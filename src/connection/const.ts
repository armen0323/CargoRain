// Set in .env.development / .env.local / the host's environment (see .env.example)
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "";
if (!BASE_URL && process.env.NODE_ENV !== "test") console.error("NEXT_PUBLIC_BASE_URL is not set: API requests will fail. See .env.example.");

// A request with no answer in this time fails instead of spinning forever
// (axios waits indefinitely by default), e.g. on a weak connection
export const REQUEST_TIMEOUT_MS = 20_000;

export const DEFAULT_HEADERS = {
  Accept: "*/*",
  "Content-Type": "application/json",
  // The API tells the platforms apart by it (feedback context, push devices)
  "X-Client-Platform": "web",
};

// Firebase Cloud Messaging for web push. All public (they end up in the bundle
// anyway); push stays off when any is missing
export const FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const FIREBASE_VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
export const IS_PUSH_CONFIGURED = Object.values(FIREBASE_CONFIG).every(Boolean) && !!FIREBASE_VAPID_KEY;

// Sent with feedback so the team can tell builds apart (from package.json, see next.config.ts)
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION;

// Vector tiles + styles for MapLibre (no key or token). Labels follow the `lang` query param
export const MAP_TILES_URL = process.env.NEXT_PUBLIC_MAP_TILES_URL;
