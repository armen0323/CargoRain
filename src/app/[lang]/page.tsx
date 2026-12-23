"use client";

import { useEffect } from "react";
import { Spinner } from "@/components/ui";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";

// The web has no onboarding: signed in → the Board, otherwise straight to Log in
export default function RootPage() {
  const router = useRouter();
  const authReady = useAuthStore((s) => s.rehydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (authReady) router.replace(isAuthenticated ? "/board" : "/login");
  }, [authReady, isAuthenticated, router]);

  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
