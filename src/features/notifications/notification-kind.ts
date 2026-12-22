import { Bell, Building2, HandCoins, Package, Truck, type LucideIcon } from "lucide-react";
import type { IconTone } from "@/components/ui";

// What a notification is about, shown by its icon and colour and used by the quick filters
export type NotificationKind = "loads" | "trucks" | "offers" | "account";
export const NOTIFICATION_KINDS: NotificationKind[] = ["loads", "trucks", "offers", "account"];
export const isNotificationKind = (value: string | null): value is NotificationKind => NOTIFICATION_KINDS.includes(value as NotificationKind);

export const KIND_LOOKS: Record<NotificationKind | "other", { icon: LucideIcon; tone: IconTone }> = {
  loads: { icon: Package, tone: "blue" },
  trucks: { icon: Truck, tone: "violet" },
  offers: { icon: HandCoins, tone: "teal" },
  account: { icon: Building2, tone: "green" },
  other: { icon: Bell, tone: "amber" },
};

// The screen it opens says it first (a load, a truck), then its category. A type added
// later is "other": it shows under All only
export const getNotificationKind = ({ type, data, category }: AppNotification): NotificationKind | "other" => {
  // An offer opens a load too, but it is about the price on it
  if (type?.startsWith("OFFER_")) return "offers";
  if (data?.screen === "cargo") return "loads";
  if (data?.screen === "truck") return "trucks";
  if (data?.screen === "company" || category === "account") return "account";
  return "other";
};

// The API sends a match's route as text, "Yerevan → Any direction" (that last part in
// English whatever the language). Any other text stays text
const ROUTE = /^([^→\n]{1,60}?)\s*→\s*([^→\n]{1,60})$/;
export const parseRoute = (body: string, anyDirection: string): { from: string; to: string } | null => {
  const match = ROUTE.exec(body.trim());
  if (!match) return null;
  const to = match[2].trim();
  return { from: match[1], to: to.toLowerCase() === "any direction" ? anyDirection : to };
};
