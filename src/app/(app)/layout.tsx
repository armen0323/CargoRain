import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard, ProfileSync, SessionExpiredWatcher } from "@/features/auth/components/auth-guards";

// Everything behind sign-in: the tabs (Board, My Shipments, Account, More) and
// the screens they open. Sidebar on desktop, bottom tab bar on small screens.
export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <SessionExpiredWatcher />
      <ProfileSync />
      <AppShell>
        <Suspense>{children}</Suspense>
      </AppShell>
    </AuthGuard>
  );
}
