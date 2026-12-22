import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { LocaleGate } from "@/features/preferences/components/locale-gate";
import { LanguageMenu } from "@/features/preferences/components/language-menu";

// Screens open to everyone: the legal documents (the sign-up form links to
// them). A slim top bar, no navigation.
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <LocaleGate>
      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="sticky top-0 z-(--z-sticky) flex h-16 items-center justify-between gap-2 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageMenu />
            <ThemeSwitcher compact />
          </div>
        </header>
        <Suspense>{children}</Suspense>
      </div>
    </LocaleGate>
  );
}
