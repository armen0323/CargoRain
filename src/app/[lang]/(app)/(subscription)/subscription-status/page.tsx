import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { FEATURES } from "@/consts/features";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Subscription status" };

export default function SubscriptionStatusPage() {
  if (!FEATURES.subscription) notFound();
  return <ScreenPlaceholder titleKey="account.subscription" back={{ href: "/account", labelKey: "tabs.account" }} />;
}
