import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { GuestGuard } from "@/features/auth/components/auth-guards";
import { WelcomeSlides } from "@/features/auth/components/welcome-slides";
import { LanguageMenu } from "@/features/preferences/components/language-menu";
import Link from "@/i18next/navigation";

// Sign-in, sign-up and password reset. Desktop: the welcome carousel on the
// left, the form on the right;
// the language / theme header stays put while the form scrolls. Small screens: just the form.
export default function AuthLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <GuestGuard>
      <div className="grid grid-cols-1 min-h-dvh flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-surface-secondary p-10 lg:flex">
          <Link href="/" className="w-fit">
            <Logo />
          </Link>
          <WelcomeSlides className="my-auto" />
        </aside>
        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-2 bg-background/90 px-4 backdrop-blur sm:px-6">
            <Link href="/" className="lg:invisible">
              <Logo />
            </Link>
            <div className="flex items-center gap-2">
              <LanguageMenu />
              <ThemeSwitcher compact />
            </div>
          </header>
          <div className="flex flex-1 justify-center px-4 py-8 sm:px-6 lg:items-center">
            <Suspense>{children}</Suspense>
          </div>
        </div>
      </div>
    </GuestGuard>
  );
}
