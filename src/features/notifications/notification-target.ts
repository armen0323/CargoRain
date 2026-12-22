// Where a notification leads, from its `data` (a list item or a push payload;
// mobile: features/notifications/notification-route.ts). Every notification is
// about one load, one truck post or the person's own company.
// Unknown screens, or ids missing, give null: the item stays in the list with its
// whole text, so types added later never break anything.

export type NotificationData = Record<string, unknown> | null | undefined;

const asId = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

const loadHref = (id: string) => `/freight/${encodeURIComponent(id)}`;
const offersHref = (id: string) => `/offers/${encodeURIComponent(id)}`;
const truckHref = (id: string) => `/truck/${encodeURIComponent(id)}`;

// `data.route`, the API's own field for the screen to open (the mobile apps use it).
// Only the app's known screens are followed: anything else falls back to `screen`
const ROUTE_PATTERNS = [/^\/freight\/[^/?#]+$/, /^\/truck\/[^/?#]+$/, /^\/offers\/[^/?#]+$/, /^\/account-info$/];
const fromRoute = (route: unknown): string | null => {
  if (typeof route !== "string") return null;
  const path = route.trim();
  return ROUTE_PATTERNS.some((pattern) => pattern.test(path)) ? path : null;
};

export const getNotificationHref = (data: NotificationData): string | null => {
  // A new offer on the person's own load: the offers on it, whatever the older route says
  if (data?.type === "OFFER_RECEIVED" && asId(data?.shipmentId)) return offersHref(asId(data.shipmentId)!);
  const route = fromRoute(data?.route);
  if (route) return route;
  const shipmentId = asId(data?.shipmentId);
  const truckPostId = asId(data?.truckPostId);
  switch (data?.screen) {
    // A load; `truckPostId`, when sent, is the person's own truck it fits
    case "cargo":
      return shipmentId ? loadHref(shipmentId) : null;
    // A truck post; `shipmentId`, when sent, is the person's own load it fits
    case "truck":
      return truckPostId ? truckHref(truckPostId) : null;
    // The own company (verified, a data change approved or rejected)
    case "company":
      return "/account-info";
    default:
      return null;
  }
};

// A small button on a notification in the list
export interface NotificationAction {
  key: string;
  // notifications.actions.*
  labelKey: string;
  href: string;
}

// What a notification can open, main page first. A matching load also links the
// person's own truck it fits (and a matching truck, their own load)
export const getNotificationActions = (data: NotificationData): NotificationAction[] => {
  const shipmentId = asId(data?.shipmentId);
  const truckPostId = asId(data?.truckPostId);
  const actions: NotificationAction[] = [];
  switch (data?.screen) {
    case "cargo":
      if (shipmentId && data.type === "OFFER_RECEIVED") {
        actions.push({ key: "offers", labelKey: "notifications.actions.viewOffers", href: offersHref(shipmentId) });
        actions.push({ key: "ownLoad", labelKey: "notifications.actions.yourLoad", href: loadHref(shipmentId) });
      } else if (shipmentId) {
        actions.push({ key: "load", labelKey: "notifications.actions.viewLoad", href: loadHref(shipmentId) });
        if (truckPostId) actions.push({ key: "ownTruck", labelKey: "notifications.actions.yourTruck", href: truckHref(truckPostId) });
      }
      break;
    case "truck":
      if (truckPostId) {
        actions.push({ key: "truck", labelKey: "notifications.actions.viewTruck", href: truckHref(truckPostId) });
        if (shipmentId) actions.push({ key: "ownLoad", labelKey: "notifications.actions.yourLoad", href: loadHref(shipmentId) });
      }
      break;
    case "company":
      actions.push({ key: "company", labelKey: "notifications.actions.viewCompany", href: "/account-info" });
      break;
  }
  return actions;
};
