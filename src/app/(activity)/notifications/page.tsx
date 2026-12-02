import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <ScreenPlaceholder
      title="Notifications"
      source="src/app/(activity)/notifications.tsx"
    />
  );
}
