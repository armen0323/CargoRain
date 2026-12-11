// CargoRain web push (Firebase Cloud Messaging). The page registers this worker
// and hands it to Firebase's getToken(); FCM then delivers each push here as
// `{ notification: { title, body, icon }, data: { notificationId, type, screen, … } }`.
// It needs no Firebase SDK: it only shows the push, and on a tap opens
// /notifications/{id}, which marks it read and goes to the screen it is about.

const PUSH = "cargorain:push";
const OPEN = "cargorain:open";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const appWindows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", (event) => {
  let payload;
  try {
    payload = event.data ? event.data.json() : null;
  } catch {
    payload = null;
  }
  if (!payload) return;
  const notification = payload.notification || {};
  const data = payload.data || {};

  event.waitUntil(
    (async () => {
      const windows = await appWindows();
      // Every open tab refreshes its list and bell badge
      windows.forEach((client) => client.postMessage({ type: PUSH, title: notification.title, body: notification.body, data }));
      // A tab the person is looking at shows it as a toast instead
      if (windows.some((client) => client.visibilityState === "visible")) return;
      await self.registration.showNotification(notification.title || "CargoRain", {
        body: notification.body,
        icon: notification.icon || "/icon-192.png",
        tag: data.notificationId,
        data,
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const id = event.notification.data && event.notification.data.notificationId;
  const path = id ? `/notifications/${encodeURIComponent(id)}` : "/notifications";

  event.waitUntil(
    (async () => {
      const [client] = await appWindows();
      if (client) {
        client.postMessage({ type: OPEN, path });
        return client.focus();
      }
      return self.clients.openWindow(path);
    })(),
  );
});
