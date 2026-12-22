import type { IconTone } from "@/components/ui";
import { AlignLeft, FileText, Map, MessagesSquare, ShieldAlert, Smartphone, Truck, Wallet, type LucideIcon } from "lucide-react";

// Topics in the order the app shows them (labels: forum.categories.*)
export const FORUM_CATEGORIES = ["general", "routes", "rates", "equipment", "customs", "app", "scam_fraud"] as const satisfies readonly ForumCategory[];

export const FORUM_CATEGORY_ICONS: Record<ForumCategory, LucideIcon> = {
  general: AlignLeft,
  routes: Map,
  rates: Wallet,
  equipment: Truck,
  customs: FileText,
  app: Smartphone,
  scam_fraud: ShieldAlert,
};

// Each topic's colour, so it reads at a glance in the list. Fraud prevention is
// orange, not red: the topic warns, the post itself is not an error
export const FORUM_CATEGORY_TONES: Record<ForumCategory, IconTone> = {
  general: "indigo",
  routes: "teal",
  rates: "green",
  equipment: "amber",
  customs: "violet",
  app: "pink",
  scam_fraud: "orange",
};

// "All topics"
export const FORUM_ALL_ICON = MessagesSquare;
export const FORUM_ALL_TONE: IconTone = "blue";

// The server's limits (SSLoad utils/forum.ts), counted in characters
export const FORUM_POST_MIN = 10;
export const FORUM_POST_MAX = 2000;
export const FORUM_COMMENT_MAX = 1000;

// A topic added on the server later reads as General
export const toForumCategory = (value: string | null | undefined): ForumCategory =>
  (FORUM_CATEGORIES as readonly string[]).includes(value ?? "") ? (value as ForumCategory) : "general";

export const isForumCategory = (value: string | null | undefined): value is ForumCategory => (FORUM_CATEGORIES as readonly string[]).includes(value ?? "");

// The first line reads as the title; the rest is the text under it
export const splitForumBody = (body: string) => {
  const [title, ...rest] = body.split("\n");
  return { title: title.trim(), text: rest.join("\n").trim() };
};

// Characters, not UTF-16 units (emoji count once), as the server counts
export const forumTextLength = (text: string) => [...text.trim()].length;
