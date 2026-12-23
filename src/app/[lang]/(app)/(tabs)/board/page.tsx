"use client";

import { ArrowUp, Bell, Package, Truck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, ButtonLink, CountBadge, Dialog, Tabs, ToneDot, Tooltip } from "@/components/ui";
import { AddPostButton } from "@/features/board/components/add-post-button";
import { BoardStickyBar } from "@/features/board/components/board-sticky-bar";
import { CargoBoard } from "@/features/board/components/cargo-board";
import { CarrierBoard } from "@/features/board/components/carrier-board";
import { FiltersDialog } from "@/features/board/components/filters-dialog";
import { RouteSearch } from "@/features/board/components/route-search";
import { BoardListHeader, BoardSearch } from "@/features/board/components/board-search";
import { SortMenu } from "@/features/board/components/sort-menu";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useNotifications";
import { useIsOnScreen, useIsScrolledFar } from "@/helpers/hooks/useListScroll";
import { useAuthStore } from "@/store/auth.store";
import { useBoardFilters, type BoardKind } from "@/store/board-filters.store";
import { useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";

type BoardView = "cargo" | "carrier";

// Mobile: app/(tabs)/board.tsx. Carriers look for cargo, customers look for
// carriers, combo companies switch between the two. The search sits on the
// accent's tint above the list (BoardSearch); on phones the route opens in a
// bottom sheet, as the mobile header pill does. One page scroll: once the search
// has scrolled away a one-line bar stands in for it (BoardStickyBar).
export default function BoardPage() {
  const { t } = useTranslation();
  const companyType = useAuthStore((s) => s.user?.companyType);
  // ?view=carrier: a notification about trucks opens the trucks side for combo companies
  // and Back from a truck returns to it
  const view: BoardView = useSearchParams().get("view") === "carrier" ? "carrier" : "cargo";
  const router = useRouter();
  const unreadCount = useUnreadNotificationsCount();
  const notificationsLabel = unreadCount ? `${t("common.notifications")}, ${t("notifications.unreadCount", { count: unreadCount })}` : t("common.notifications");
  const [filters, setFilters] = useState<{ open: boolean; filterId?: string | null }>({ open: false });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const shown: BoardView = companyType === "customer" ? "carrier" : companyType === "combo" ? view : "cargo";
  const title = companyType === "customer" ? t("tabs.trucks") : companyType === "carrier" ? t("tabs.freights") : t("tabs.board");
  // The board on screen: loads (cargo) or free trucks; each keeps its own filters and sort
  const board: BoardKind = shown === "cargo" ? "cargo" : "truck";
  const activeFilterId = useBoardFilters(board).activeFilterId;
  const searchLabel = t(board === "truck" ? "truck.searchTrucks" : "load.searchLoads");
  // How many posts match, reported by the list once it loads
  const [total, setTotal] = useState<number>();
  const onTotal = useCallback((n: number | undefined) => setTotal(n), []);

  const searchRef = useRef<HTMLDivElement>(null);
  const isSearchVisible = useIsOnScreen(searchRef);
  const isFar = useIsScrolledFar();
  const openFilters = () => setFilters({ open: true, filterId: activeFilterId });
  // From the sticky bar: back up to the route fields; phones open the route sheet in place
  const openRoute = () => {
    if (!window.matchMedia("(min-width: 48rem)").matches) return setIsSearchOpen(true);
    window.scrollTo({ top: 0 });
    searchRef.current?.querySelector("input")?.focus({ preventScroll: true });
  };

  const tabs = companyType === "combo" && (
    <Tabs
      aria-label={t("tabs.board")}
      items={[
        {
          value: "cargo",
          label: (
            <>
              <Package size={16} aria-hidden /> {t("load.cargoBoard")}
            </>
          ),
        },
        {
          value: "carrier",
          label: (
            <>
              <Truck size={16} aria-hidden /> {t("load.carrierBoard")}
            </>
          ),
        },
      ]}
      value={view}
      onValueChange={(next) => {
        setTotal(undefined);
        router.replace(next === "carrier" ? "/board?view=carrier" : "/board", { scroll: false });
        if (!isSearchVisible) window.scrollTo({ top: 0 });
      }}
      fullWidth
      className="md:w-auto"
    />
  );

  return (
    <PageContainer>
      <PageHeader
        title={title}
        description={
          FEATURES.boardCounts && total != null ? (
            <span className="inline-flex items-center gap-2">
              <ToneDot tone="green" />
              {t(board === "truck" ? "web.boardPage.activeTrucks" : "web.boardPage.activeLoads", { count: total })}
            </span>
          ) : undefined
        }
        actions={
          <>
            <Tooltip content={t("common.notifications")} side="bottom">
              <span className="relative inline-flex">
                <ButtonLink href="/notifications" variant="tertiary" isIconOnly aria-label={notificationsLabel}>
                  <Bell size={18} aria-hidden />
                </ButtonLink>
                <CountBadge count={unreadCount} className="pointer-events-none absolute -top-1 -right-1" />
              </span>
            </Tooltip>
            <AddPostButton />
          </>
        }
      />

      <div ref={searchRef}>
        <BoardSearch
          key={board}
          board={board}
          tabs={tabs}
          onOpenFilters={openFilters}
          onOpenRouteSheet={() => setIsSearchOpen(true)}
          onEditFilter={(filterId) => setFilters({ open: true, filterId })}
        />
      </div>

      <section aria-label={title}>
        <BoardStickyBar board={board} isShown={!isSearchVisible} tabs={tabs} onOpenRoute={openRoute} onOpenFilters={openFilters} />
        <div className="flex flex-col gap-3">
          <BoardListHeader board={board} total={total} sort={<SortMenu board={board} variant="outline" />} />
          {shown === "cargo" ? <CargoBoard onTotal={onTotal} /> : <CarrierBoard onTotal={onTotal} />}
        </div>
      </section>
      {isFar && (
        <Tooltip content={t("web.boardPage.backToTop")}>
          <Button
            variant="surface"
            size="sm"
            isIconOnly
            aria-label={t("web.boardPage.backToTop")}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed right-4 bottom-[calc(var(--mobile-tabbar-height)+1rem+env(safe-area-inset-bottom))] z-(--z-sidebar) lg:right-8 lg:bottom-8"
          >
            <ArrowUp size={18} aria-hidden />
          </Button>
        </Tooltip>
      )}
      <FiltersDialog board={board} isOpen={filters.open} filterId={filters.filterId} onOpenChange={(open) => setFilters((f) => ({ ...f, open }))} />
      <Dialog isOpen={isSearchOpen} onOpenChange={setIsSearchOpen} variant="sheet" title={searchLabel}>
        <RouteSearch key={board} board={board} layout="stacked" onSearched={() => setIsSearchOpen(false)} />
      </Dialog>
    </PageContainer>
  );
}
