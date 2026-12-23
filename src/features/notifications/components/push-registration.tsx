"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";
import { refreshNotifications, refreshNotificationSettings } from "@/features/notifications/hooks/useNotifications";
import { profileQueryKey } from "@/features/account/hooks/useProfile";
import { refreshOffers } from "@/features/offers/hooks/useOffers";
import { getNotificationHref } from "@/features/notifications/notification-target";
import { OPEN_MESSAGE, PUSH_MESSAGE, syncPushDevice } from "@/features/notifications/push";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";

const RESYNC_MS = 10 * 60_000;

interface WorkerMessage {
  type?: string;
  title?: string;
  body?: string;
  path?: string;
  data?: Record<string, string>;
}

// Signed-in only. Keeps this browser's push device in step with its permission
// (registered when allowed, removed when blocked), and handles what
// the service worker sends: a push while the tab is open becomes a toast and
// refreshes the list and badge; a tap on a system notification opens it here.
export function PushRegistration() {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const accessToken = useAuthStore((s) => s.accessToken);
  // The person: the company's business account or one of its members (each has their own device)
  const personKey = useAuthStore((s) => {
    const account = s.user?.account;
    return `${s.user?.id}:${account && "id" in account ? account.id : "business"}`;
  });
  const isSignedIn = !!accessToken;

  const lastSync = useRef(0);

  // After each sign-in (a new person or a new session), then again when the tab comes
  // back to the front, at most every few minutes: the person may have changed the
  // browser's permission meanwhile, and Firebase may have rotated the token
  useEffect(() => {
    if (!isSignedIn) return;
    const sync = () => {
      lastSync.current = Date.now();
      syncPushDevice()
        .then(() => refreshNotificationSettings(queryClient))
        .catch((error) => console.warn("Push registration failed:", error));
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastSync.current > RESYNC_MS) sync();
    };
    sync();
    document.addEventListener("visibilitychange", onVisible);
    // A registration that failed while offline is tried again on reconnect
    window.addEventListener("online", sync);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", sync);
    };
    // Keyed on the person, not the access token: it changes on every refresh
  }, [isSignedIn, personKey, queryClient]);

  useEffect(() => {
    if (!isSignedIn || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      if (message?.type === OPEN_MESSAGE && message.path) {
        router.push(message.path);
        return;
      }
      if (message?.type !== PUSH_MESSAGE) return;
      refreshNotifications(queryClient);
      // A new offer, or an answer to one: the open lists and the load catch up at once
      if (message.data?.type?.startsWith("OFFER_")) refreshOffers(queryClient);
      // The company was verified, or our team asked for something
      if (message.data?.screen === "company") queryClient.invalidateQueries({ queryKey: profileQueryKey });
      if (document.visibilityState !== "visible" || !message.title) return;
      const id = message.data?.notificationId;
      const canOpen = !!id || !!getNotificationHref(message.data);
      toast.show({
        label: message.title,
        description: message.body,
        action: canOpen ? { label: t("notifications.open"), onClick: () => router.push(id ? `/notifications/${encodeURIComponent(id)}` : "/notifications") } : undefined,
      });
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [isSignedIn, queryClient, router, t, toast]);

  return null;
}
