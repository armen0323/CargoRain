"use client";

import { CircleUser, Heart, LayoutList, Map, Menu, Package, Search, Truck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { Logo } from "./logo";
import { ThemeSwitcher } from "./theme-switcher";

interface NavItem {
  href: string;
  labelKey: string;
  icon: LucideIcon;
}

// The first tab is named after what the board lists (load-board (tabs)/_layout.tsx):
// trucks for customers, freights for carriers, "Board" for combo / signed out
const useTabs = (): NavItem[] => {
  const companyType = useAuthStore((s) => s.user?.companyType);
  const isCarrier = companyType === "carrier";
  return [
    {
      href: "/board",
      labelKey: companyType === "customer" ? "tabs.trucks" : isCarrier ? "tabs.freights" : "tabs.board",
      icon: LayoutList,
    },
    { href: "/my-shipments", labelKey: isCarrier ? "tabs.myTrucks" : "tabs.myShipments", icon: isCarrier ? Truck : Package },
    { href: "/account", labelKey: "tabs.account", icon: CircleUser },
    { href: "/more", labelKey: "tabs.more", icon: Menu },
  ];
};

// Desktop adaptation: the most used "More" links sit right in the sidebar
const SHORTCUTS: NavItem[] = [
  { href: "/favorites", labelKey: "tabs.favorites", icon: Heart },
  { href: "/map", labelKey: "tabs.map", icon: Map },
  { href: "/search-company", labelKey: "tabs.searchCompany", icon: Search },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

// Mobile shows a bottom tab bar; on desktop (lg+) it becomes a sidebar.
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const tabs = useTabs();

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 z-(--z-sidebar) hidden h-dvh w-(--sidebar-width) shrink-0 flex-col gap-6 border-r border-border bg-surface px-3 py-5 lg:flex">
        <Link href="/board" className="px-3">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {tabs.map((item) => (
            <SidebarLink key={item.href} item={item} label={t(item.labelKey)} active={isActive(pathname, item.href)} />
          ))}
        </nav>
        <nav aria-label="Shortcuts" className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{t("tabs.more")}</p>
          {SHORTCUTS.map((item) => (
            <SidebarLink key={item.href} item={item} label={t(item.labelKey)} active={isActive(pathname, item.href)} />
          ))}
        </nav>
        <div className="mt-auto px-3">
          <ThemeSwitcher />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-(--mobile-tabbar-height) lg:pb-0">
        <header className="sticky top-0 z-(--z-sticky) flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur lg:hidden">
          <Logo />
          <ThemeSwitcher compact />
        </header>
        {children}
      </div>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-(--z-sidebar) flex h-(--mobile-tabbar-height) border-t border-border bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {tabs.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn("flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", active ? "text-accent" : "text-muted")}
            >
              <item.icon size={22} aria-hidden />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function SidebarLink({ item, label, active }: { item: NavItem; label: string; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-(--duration-fast)",
        active ? "bg-accent-soft text-accent-soft-foreground" : "text-muted hover:bg-default-soft hover:text-foreground",
      )}
    >
      <item.icon size={18} aria-hidden />
      <span className="truncate">{label}</span>
    </Link>
  );
}

// Page header used inside the shell (title + optional actions on the right)
export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cn("mx-auto flex w-full max-w-(--content-max-width) flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8", className)}>{children}</main>;
}
