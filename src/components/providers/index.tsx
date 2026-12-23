"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { AppThemeProvider } from "@/contexts/app-theme-context";
import type { LanguageCode } from "@/features/preferences/languages";
import { I18nProvider } from "./i18n-provider";

// Web counterpart of the provider stack in load-board's app/_layout.tsx
// (QueryClient + theme + i18n). Native-only providers (gesture handler,
// keyboard controller, HeroUINativeProvider, OTA UpdateSheet) have no web equivalent.
export function Providers({ locale, children }: { locale: LanguageCode; children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // A timeout already waited REQUEST_TIMEOUT_MS: one more try, not three (over a minute of spinning).
            // A 400/404 never succeeds (gone, or a bad id in the link)
            retry: (failureCount, error) => {
              const apiError = error as unknown as ApiError | null;
              if (apiError?.status === 400 || apiError?.status === 404) return false;
              return failureCount < (apiError?.isTimeout ? 1 : 3);
            },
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
        <I18nProvider locale={locale}>
          <ToastProvider>{children}</ToastProvider>
        </I18nProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}
