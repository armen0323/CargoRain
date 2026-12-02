"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { AppThemeProvider } from "@/contexts/app-theme-context";
import { I18nProvider } from "./i18n-provider";

// Web counterpart of the provider stack in load-board's app/_layout.tsx
// (QueryClient + theme + i18n). Native-only providers (gesture handler,
// keyboard controller, HeroUINativeProvider, OTA UpdateSheet) have no web equivalent.
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retryDelay: 1000,
            staleTime: 0,
            refetchOnReconnect: true,
            refetchOnWindowFocus: true,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <I18nProvider>
          <ToastProvider>{children}</ToastProvider>
        </I18nProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}
