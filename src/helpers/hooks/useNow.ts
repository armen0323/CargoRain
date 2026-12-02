"use client";

import { useSyncExternalStore } from "react";

// The current time for relative labels ("5m", "2d ago"). Null while
// prerendering / hydrating (so server and client HTML match), then the
// browser's clock, refreshed every 30 s so a long-open board stays current.
const TICK_MS = 30_000;
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, TICK_MS);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
};

const getSnapshot = () => (now ||= Date.now());
const getServerSnapshot = () => null;

export const useNow = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
