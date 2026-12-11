"use client";

import { Ban, Bell, ChevronLeft, CircleUser, Heart, LayoutList, Map, Menu, Package, Search, Star, Truck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "@/helpers/hooks/useDocumentTitle";
import { Avatar } from "@/components/ui/avatar";
import { CountBadge } from "@/components/ui/count-badge";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useNotifications";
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
    {
      href: "/my-shipments",
      labelKey: isCarrier ? "tabs.myTrucks" : "tabs.myShipments",
      icon: isCarrier ? Truck : Package,
    },
    { href: "/account", labelKey: "tabs.account", icon: CircleUser },
    { href: "/more", labelKey: "tabs.more", icon: Menu },
  ];
};

// Desktop: no "More" page. Everything it lists sits in the sidebar, in the same
// two groups, so each screen has exactly one entry; Account moves to the
// footer next to the theme switcher. On mobile the tab bar keeps More.
const SIDEBAR_GROUPS: { titleKey: string; items: NavItem[] }[] = [
  {
    titleKey: "tabs.moreGroups.general",
    items: [
      { href: "/favorites", labelKey: "tabs.favorites", icon: Heart },
      { href: "/map", labelKey: "tabs.map", icon: Map },
      { href: "/notifications", labelKey: "tabs.notifications", icon: Bell },
    ],
  },
  {
    titleKey: "tabs.moreGroups.companies",
    items: [
      { href: "/search-company", labelKey: "web.nav.searchCompanies", icon: Search },
      { href: "/favorite-companies", labelKey: "web.nav.savedCompanies", icon: Star },
      { href: "/blocked-companies", labelKey: "web.nav.blockedCompanies", icon: Ban },
    ],
  },
];
const SIDEBAR_TABS = ["/board", "/my-shipments"];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

// Mobile shows a bottom tab bar; on desktop (lg+) it becomes a sidebar.
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const tabs = useTabs();
  const user = useAuthStore((s) => s.user);
  const unreadCount = useUnreadNotificationsCount();
  const unreadLabel = unreadCount ? t("notifications.unreadCount", { count: unreadCount }) : undefined;

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 z-(--z-sidebar) hidden h-dvh w-(--sidebar-width) shrink-0 flex-col gap-6 border-r border-border bg-surface px-3 py-5 lg:flex">
        <Link href="/board" className="px-3">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
          <div className="flex flex-col gap-1">
            {tabs
              .filter((item) => SIDEBAR_TABS.includes(item.href))
              .map((item) => (
                <SidebarLink key={item.href} item={item} label={t(item.labelKey)} active={isActive(pathname, item.href)} />
              ))}
          </div>
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.titleKey} className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted uppercase">{t(group.titleKey)}</p>
              {group.items.map((item) => (
                <SidebarLink
                  key={item.href}
                  item={item}
                  label={t(item.labelKey)}
                  active={isActive(pathname, item.href)}
                  badge={item.href === "/notifications" && <CountBadge count={unreadCount} label={unreadLabel} className="ml-auto" />}
                />
              ))}
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          {/* The signed-in company, linking to Account */}
          <Link
            href="/account"
            aria-current={isActive(pathname, "/account") ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-(--duration-fast)",
              isActive(pathname, "/account") ? "bg-accent-soft" : "hover:bg-default-soft",
            )}
          >
            <Avatar name={user?.companyName || t("tabs.account")} size="sm" color="accent" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">{user?.companyName || t("tabs.account")}</span>
              <span className="text-xs text-muted">{t("tabs.account")}</span>
            </span>
          </Link>
          <div className="px-1">
            <ThemeSwitcher />
          </div>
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
              className={cn("flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", active ? "text-accent-strong" : "text-muted")}
            >
              {/* Notifications live under More on small screens */}
              <span className="relative">
                <item.icon size={22} aria-hidden />
                {item.href === "/more" && !!unreadCount && <CountBadge variant="dot" label={unreadLabel} className="absolute -top-0.5 -right-1" />}
              </span>
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function SidebarLink({ item, label, active, badge }: { item: NavItem; label: string; active: boolean; badge?: ReactNode }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-(--duration-fast)",
        active ? "bg-accent-soft text-accent-strong" : "text-muted hover:bg-default-soft hover:text-foreground",
      )}
    >
      <item.icon size={18} aria-hidden />
      <span className="truncate">{label}</span>
      {badge}
    </Link>
  );
}

// Page header used inside the shell (title + optional actions on the right)
interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  // Detail screens (load, company, settings pages): a link back to the list
  back?: { href: string; label: ReactNode };
}

export function PageHeader({ title, description, actions, back }: PageHeaderProps) {
  useDocumentTitle(title);
  return (
    <div className="flex flex-col gap-2">
      {back && (
        <Link href={back.href} className="-ml-1 inline-flex w-fit items-center gap-1 rounded-lg px-1 text-sm text-muted transition-colors hover:text-foreground">
          <ChevronLeft size={16} aria-hidden /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          {description && <p className="max-w-(--reading-max-width) text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

// size "full": lists, boards, detail pages (--content-max-width).
// size "form": every form / settings page (add & edit posts, password, invite…)
// gets one centered column (--form-max-width), wide enough for two-column
// FormGrid rows, so inputs never stretch across a wide screen.
export function PageContainer({ children, className, size = "full" }: { children: ReactNode; className?: string; size?: "full" | "form" }) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8",
        size === "form" ? "max-w-[calc(var(--form-max-width)+4rem)]" : "max-w-(--content-max-width)",
        className,
      )}
    >
      {children}
    </main>
  );
}

// Controls that stay pinned at the top while a long list scrolls (Board tabs,
// search, filters), grouped on one surface. The band around it has the page's
// own background, so the list slides under it without visible edges; the
// surface lifts with a shadow once it is stuck. On mobile it sits under the
// sticky app header (h-14).
export function StickyToolbar({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      setIsStuck(window.scrollY > 0 && el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).top) + 0.5);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={ref} data-stuck={isStuck || undefined} className="group sticky top-14 z-(--z-sticky) -mx-4 -my-3 bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8">
      <div
        className={cn(
          "@container flex flex-col gap-2 rounded-3xl border border-border/60 bg-surface p-2 shadow-surface transition-shadow duration-(--duration-normal) group-data-stuck:shadow-popover",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
