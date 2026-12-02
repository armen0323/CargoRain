"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";

// Web counterpart of load-board's src/components/tab-bar.tsx (NativeTabs on iOS 26).
// TODO: label the first tab by company type like the mobile app
// (tabs.trucks for customers, tabs.freights for carriers, tabs.board for combo).
const TABS = [
  { href: "/board", labelKey: "tabs.board" },
  { href: "/my-shipments", labelKey: "tabs.myShipments" },
  { href: "/account", labelKey: "tabs.account" },
  { href: "/more", labelKey: "tabs.more" },
] as const;

export function TabBar() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <nav className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur">
      <ul className="mx-auto flex max-w-3xl gap-1 px-4">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={`block px-3 py-3 text-sm font-medium ${
                  active ? "text-accent border-b-2 border-accent" : "text-muted hover:text-foreground"
                }`}
              >
                {t(tab.labelKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
