"use client";

import {
  Ban,
  Bell,
  ChartColumn,
  ChevronLeft,
  CircleUser,
  HandCoins,
  Heart,
  LayoutList,
  Map,
  Menu,
  MessagesSquare,
  Package,
  Search,
  Star,
  Truck,
  type LucideIcon,
} from "lucide-react";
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
import Link, { usePathname } from "@/i18next/navigation";
import useShipmentsTitleKey from "@/features/my-shipments/hooks/useShipmentsTitleKey";
import { getAccountLock } from "@/helpers/utils/account-status";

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
  const shipmentsTitleKey = useShipmentsTitleKey();
  return [
    {
      href: "/board",
      labelKey: companyType === "customer" ? "tabs.trucks" : isCarrier ? "tabs.freights" : "tabs.board",
      icon: LayoutList,
    },
    {
      href: "/my-shipments",
      labelKey: shipmentsTitleKey,
      icon: isCarrier ? Truck : Package,
    },
    { href: "/account", labelKey: "tabs.account", icon: CircleUser },
    { href: "/more", labelKey: "tabs.more", icon: Menu },
  ];
};

// Desktop: no "More" page. Everything it lists sits in the sidebar, in the same
// groups, so each screen has exactly one entry; Account moves to the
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
  { titleKey: "tabs.moreGroups.community", items: [{ href: "/forum", labelKey: "forum.title", icon: MessagesSquare }] },
  {
    titleKey: "tabs.moreGroups.companies",
    items: [
      { href: "/search-company", labelKey: "web.nav.searchCompanies", icon: Search },
      { href: "/favorite-companies", labelKey: "web.nav.savedCompanies", icon: Star },
      { href: "/blocked-companies", labelKey: "web.nav.blockedCompanies", icon: Ban },
    ],
  },
];
// Open up once our team verifies the company
const LOCKED_UNTIL_VERIFIED = ["/forum", "/search-company"];
const SIDEBAR_TABS = ["/board", "/my-shipments"];
// After the two tabs; on phones they are in My Shipments' header and in Account
const SIDEBAR_WORK: NavItem[] = [
  { href: "/offers", labelKey: "offers.title", icon: HandCoins },
  { href: "/analytics", labelKey: "analytics.title", icon: ChartColumn },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

// Mobile shows a bottom tab bar; on desktop (lg+) it becomes a sidebar.
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const tabs = useTabs();
  const user = useAuthStore((s) => s.user);
  const isLocked = !!getAccountLock(user);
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
            {[...tabs.filter((item) => SIDEBAR_TABS.includes(item.href)), ...SIDEBAR_WORK].map((item) => (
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
                  isDisabled={isLocked && LOCKED_UNTIL_VERIFIED.includes(item.href)}
                  badge={item.href === "/notifications" && <CountBadge count={unreadCount} label={unreadLabel} tone="accent" className="ml-auto" />}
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

function SidebarLink({ item, label, active, isDisabled, badge }: { item: NavItem; label: string; active: boolean; isDisabled?: boolean; badge?: ReactNode }) {
  if (isDisabled) {
    return (
      <span aria-disabled className="flex h-10 cursor-not-allowed items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted opacity-(--opacity-disabled)">
        <item.icon size={18} aria-hidden />
        <span className="truncate">{label}</span>
      </span>
    );
  }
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
  // The page shows its h1 itself, inside its first card (a forum post): only the
  // back link is drawn here, with `meta` (chips) and `actions` on its line; `title` still names the browser tab
  isTitleInContent?: boolean;
  // "hero": a section's landing page (the forum) in a framed band with a soft
  // accent glow, a larger title, an eyebrow above it and facts under it
  variant?: "default" | "hero";
  // hero only: a small label above the title
  eyebrow?: ReactNode;
  // hero: short facts under the description (icon + text). isTitleInContent: chips after the back link
  meta?: ReactNode;
}

export function PageHeader({ title, description, actions, back, isTitleInContent, variant = "default", eyebrow, meta }: PageHeaderProps) {
  useDocumentTitle(title);
  if (variant === "hero") {
    return (
      <header className="relative isolate overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-surface">
        {/* The glow is drawn from the theme's accent, so every theme gets its own */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_100%_0%,var(--accent-soft),transparent_70%)]" />
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 -z-10 w-1/2 bg-[radial-gradient(var(--border)_1px,transparent_1px)] mask-l-from-0% mask-l-to-100% bg-size-[18px_18px] opacity-70"
        />
        <div className="flex flex-col gap-5 p-5 sm:p-8 md:flex-row md:items-end md:justify-between">
          <div className="flex min-w-0 flex-col gap-3">
            {eyebrow && <span className="inline-flex w-fit items-center gap-1.5 rounded-3xl bg-accent-soft px-3 py-1 text-xs font-medium text-accent-strong">{eyebrow}</span>}
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h1>
              {description && <p className="max-w-(--reading-max-width) text-base text-muted">{description}</p>}
            </div>
            {meta && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-muted">{meta}</div>}
          </div>
          {actions && <div className="flex shrink-0 flex-col gap-3 max-md:w-full md:items-end">{actions}</div>}
        </div>
      </header>
    );
  }
  const backLink = back && (
    <Link href={back.href} className="-my-1 -ml-1 inline-flex w-fit items-center gap-1 rounded-lg px-1 py-1 text-sm text-muted transition-colors hover:text-foreground">
      <ChevronLeft size={16} aria-hidden /> {back.label}
    </Link>
  );
  if (isTitleInContent && (meta || actions)) {
    // Phones: the way back and the action, the chips on a line under them
    return (
      <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2">
        {backLink}
        {meta && <div className="order-1 flex flex-wrap items-center gap-2 max-sm:w-full sm:order-none">{meta}</div>}
        {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {backLink}
      {!isTitleInContent && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
            {description && <p className="max-w-(--reading-max-width) text-sm text-muted">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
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

// Phones (below md): a page's main action pinned above the tab bar while the
// page scrolls (a load's price and "Call"). The empty block keeps the page's end clear of
// it, and toasts rise above it (--bottom-bar-height, styles/base.css)
export function BottomActionBar({ children, variant = "surface" }: { children: ReactNode; variant?: "surface" | "accent" }) {
  return (
    <div className="h-14 md:hidden">
      <div
        data-bottom-bar
        className={cn(
          "fixed inset-x-3 bottom-[calc(var(--mobile-tabbar-height)+0.75rem)] z-(--z-sticky) mx-auto flex max-w-lg items-center gap-3 rounded-4xl py-2.5 pr-2.5 pl-4.5 shadow-popover",
          variant === "accent" ? "bg-accent-solid text-accent-foreground" : "border border-border bg-surface",
        )}
      >
        {children}
      </div>
    </div>
  );
}

// A long form's changes waiting to be saved: a bar that stays in sight at the bottom of the screen until
// they are saved or dropped. Render it last in the form, only while there are changes
export function SaveBar({ message, children }: { message: ReactNode; children: ReactNode }) {
  return (
    <div
      data-bottom-bar
      role="status"
      className="sticky bottom-[calc(var(--mobile-tabbar-height)+0.75rem)] z-(--z-sticky) flex animate-toast-in flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-surface py-3 pr-3 pl-5 shadow-popover max-sm:px-3 lg:bottom-6"
    >
      <p className="text-sm font-medium text-foreground max-sm:px-1.5">{message}</p>
      <div className="flex gap-2.5 max-sm:w-full max-sm:*:flex-1">{children}</div>
    </div>
  );
}

// Controls that stay pinned at the top while a long list scrolls (the forum's
// tabs), grouped on one surface. The band around it has the page's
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

// A one-line stand-in for a tall block that has scrolled away (the Board's
// search). Put it first inside the list's container: it pins to the top there
// and takes no room, so the list doesn't jump when it appears.
export function RevealToolbar({ isShown, label, children }: { isShown: boolean; label: string; children: ReactNode }) {
  if (!isShown) return null;
  return (
    <div className="sticky top-14 z-(--z-sticky) h-0 lg:top-0">
      <div className="absolute inset-x-0 top-0 -mx-4 bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div role="toolbar" aria-label={label} className="@container rounded-3xl border border-border/60 bg-surface p-2 shadow-popover">
          {children}
        </div>
      </div>
    </div>
  );
}
