"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/layout/logo";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { ButtonLink, Spinner } from "@/components/ui";
import { WelcomeSlides } from "@/features/auth/components/welcome-slides";
import { LanguageMenu } from "@/features/preferences/components/language-menu";
import { useAuthStore } from "@/store/auth.store";
import { useSettingsStore } from "@/store/settings.store";

// Mobile: src/app/index.tsx. Signed in → the Board; first visit → onboarding;
// otherwise the welcome carousel with Sign up / Log in.
export default function WelcomePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const authReady = useAuthStore((s) => s.rehydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const settingsReady = useSettingsStore((s) => s.rehydrated);
  const onboardingCompleted = useSettingsStore((s) => s.onboardingCompleted);
  const ready = authReady && settingsReady;
  const redirectTo = !ready ? null : isAuthenticated ? "/board" : !onboardingCompleted ? "/onboarding" : null;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (!ready || redirectTo) {
    return (
      <div className="flex min-h-dvh flex-1 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <LanguageMenu />
          <ThemeSwitcher compact />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-10 px-4 py-8 sm:px-6">
        <h1 className="sr-only">CargoRain</h1>
        <WelcomeSlides />
        {/* Grid, not flex: full-width buttons in a flex row don't shrink and spill out of the column */}
        <div className="mx-auto grid grid-cols-1 w-full max-w-md gap-3 sm:grid-cols-2">
          <ButtonLink href="/signup" size="lg" fullWidth>
            {t("auth.signUp")}
          </ButtonLink>
          <ButtonLink href="/login" size="lg" variant="secondary" fullWidth>
            {t("auth.login")}
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
