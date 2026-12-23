import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { TrailRecorder } from "@/components/layout/trail-recorder";
import { AuthGuard, ProfileSync, SessionExpiredWatcher } from "@/features/auth/components/auth-guards";
import { OfflineNotice } from "@/features/network/offline-notice";
import { PushRegistration } from "@/features/notifications/components/push-registration";

// Everything behind sign-in: the tabs (Board, My Shipments, Account, More) and
// the screens they open. Sidebar on desktop, bottom tab bar on small screens.
export default function SignedInLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <AuthGuard>
      <SessionExpiredWatcher />
      <ProfileSync />
      <PushRegistration />
      <OfflineNotice />
      <Suspense>
        <TrailRecorder />
      </Suspense>
      <AppShell>
        <Suspense>{children}</Suspense>
      </AppShell>
    </AuthGuard>
  );
}
