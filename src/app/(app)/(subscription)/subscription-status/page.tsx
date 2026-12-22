import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Subscription status" };

export default function SubscriptionStatusPage() {
  return <ScreenPlaceholder titleKey="account.subscription" back={{ href: "/account", labelKey: "tabs.account" }} />;
}
