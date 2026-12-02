import type { Metadata } from "next";
import { ScreenPlaceholder } from "@/components/screen-placeholder";

export const metadata: Metadata = { title: "Invite member" };

export default function TeamInvitePage() {
  return (
    <ScreenPlaceholder
      title="Invite member"
      source="src/app/(profile)/team/invite.tsx"
    />
  );
}
