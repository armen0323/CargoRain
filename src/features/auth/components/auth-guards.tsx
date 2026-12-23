"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Spinner, useToast } from "@/components/ui";
import useProfile from "@/features/account/hooks/useProfile";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";
import { stripLocale } from "@/i18next/locale";

// Tokens live in localStorage, so the session is only known in the browser,
// once the auth store has rehydrated. Until then the guards show a spinner.
function FullScreenSpinner() {
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

// Signed-in area: sends guests to /login?next=<this page>
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const rehydrated = useAuthStore((s) => s.rehydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // The URL is read here, not with usePathname(), so the shell can prerender
  useEffect(() => {
    if (!rehydrated || isAuthenticated) return;
    const { pathname, search } = window.location;
    router.replace(`/login?next=${encodeURIComponent(stripLocale(pathname) + search)}`);
  }, [rehydrated, isAuthenticated, router]);

  if (!rehydrated || !isAuthenticated) return <FullScreenSpinner />;
  return children;
}

// Where to go after signing in: the page AuthGuard bounced the user from
// (`?next=`, same-origin paths only), otherwise the Board
const getSignedInTarget = () => {
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") ? next : "/board";
};

// Login, sign-up, password reset: a signed-in user goes on to the app. This
// is also what moves the user on after logging in or verifying the email.
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const rehydrated = useAuthStore((s) => s.rehydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (rehydrated && isAuthenticated) router.replace(getSignedInTarget());
  }, [rehydrated, isAuthenticated, router]);

  if (!rehydrated || isAuthenticated) return <FullScreenSpinner />;
  return children;
}

// When the API interceptor kills the session (refresh token missing or
// rejected), drop cached data and send the user to login (mobile:
// features/auth/components/session-expired-watcher.tsx)
export function SessionExpiredWatcher() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const clearSessionExpired = useAuthStore((s) => s.clearSessionExpired);

  useEffect(() => {
    if (!sessionExpired) return;
    clearSessionExpired();
    queryClient.clear();
    router.replace("/login");
    toast.show({ variant: "warning", label: t("common.sessionExpired") });
  }, [sessionExpired, clearSessionExpired, queryClient, toast, t, router]);

  return null;
}

// Loads GET /profile once per signed-in session and keeps the stored user in
// step with it. Every screen reads the company type, role and approval from that
// user (board tabs, the "company hidden until approval" notice, permissions), and
// a session restored from storage or a fresh sign-in may not carry it yet.
export function ProfileSync() {
  useProfile();
  return null;
}
