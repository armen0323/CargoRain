import { FIREBASE_CONFIG, FIREBASE_VAPID_KEY, IS_PUSH_CONFIGURED } from "@/connection/const";
import { notificationService } from "@/services/notification.service";

// Web push through Firebase Cloud Messaging, as the backend sends it to every
// platform. Firebase is loaded only when push is turned on.

const SERVICE_WORKER_URL = "/firebase-messaging-sw.js";
// Firebase's own default scope: the worker only handles pushes, never the app's pages
const SERVICE_WORKER_SCOPE = "/firebase-cloud-messaging-push-scope";

// Messages the service worker posts to open tabs
export const PUSH_MESSAGE = "cargorain:push";
export const OPEN_MESSAGE = "cargorain:open";

// HTTPS (or localhost), a service worker and the Push API. Safari on iOS has them only for an installed web app
const isPushSupported = () => typeof window !== "undefined" && window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export type PushAvailability = "unavailable" | "blocked" | "available";

// unavailable: not configured for this build or not supported by the browser; blocked: the person denied it
export const getPushAvailability = (): PushAvailability => {
  if (!IS_PUSH_CONFIGURED || !isPushSupported()) return "unavailable";
  return Notification.permission === "denied" ? "blocked" : "available";
};

const getPushToken = async () => {
  const registration = await navigator.serviceWorker.register(SERVICE_WORKER_URL, { scope: SERVICE_WORKER_SCOPE });
  const [{ getApps, initializeApp }, { getMessaging, getToken }] = await Promise.all([import("firebase/app"), import("firebase/messaging")]);
  const app = getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
  return getToken(getMessaging(app), { vapidKey: FIREBASE_VAPID_KEY, serviceWorkerRegistration: registration });
};

// Sends this browser's token to the server (PUT /notification/push-token). The
// server keeps one device per person, so this runs after every sign-in. Getting
// the token again on each visit also covers Firebase rotating it.
export const registerPush = async () => {
  const token = await getPushToken();
  await notificationService.registerPushToken(token);
};

// On sign-in and on every app start, as the backend asks: the browser allows
// notifications → register this device; it blocks them → remove the device, so the
// settings can say "blocked in the browser". Not asked yet → nothing (the list still works).
// The in-app switch is `push` in the settings, which this never touches.
export const syncPushDevice = async () => {
  const availability = getPushAvailability();
  if (availability === "blocked") return notificationService.removePushToken();
  if (availability === "available" && Notification.permission === "granted") return registerPush();
};

// "Allow in this browser": asks for the permission, then registers. Answers the permission
export const allowPushHere = async (): Promise<NotificationPermission> => {
  if (getPushAvailability() !== "available") return "denied";
  const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
  if (permission === "granted") await registerPush();
  return permission;
};
