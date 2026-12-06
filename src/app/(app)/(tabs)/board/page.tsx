"use client";

import { Bell, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader, StickyToolbar } from "@/components/layout/app-shell";
import { Button, ButtonLink, Chip, Dialog, Tabs, Tooltip } from "@/components/ui";
import { AddPostButton } from "@/features/board/components/add-post-button";
import { CargoBoard } from "@/features/board/components/cargo-board";
import { CarrierBoard } from "@/features/board/components/carrier-board";
import { FiltersDialog } from "@/features/board/components/filters-dialog";
import { RouteSearch } from "@/features/board/components/route-search";
import { SavedFiltersBar } from "@/features/board/components/saved-filters-bar";
import { SortMenu } from "@/features/board/components/sort-menu";
import { useAuthStore } from "@/store/auth.store";
import { useBoardFiltersStore } from "@/store/board-filters.store";

type BoardView = "cargo" | "carrier";

// Mobile: app/(tabs)/board.tsx. Carriers look for cargo, customers look for
// carriers, combo companies switch between the two. The tabs, search and
// filters stay pinned while the list scrolls; on small screens the route
// search opens in a bottom sheet, as the mobile header pill does.
export default function BoardPage() {
  const { t } = useTranslation();
  const companyType = useAuthStore((s) => s.user?.companyType);
  const savedFiltersCount = useBoardFiltersStore((s) => s.savedFilters.length);
  const [view, setView] = useState<BoardView>("cargo");
  const [filters, setFilters] = useState<{ open: boolean; filterId?: string | null }>({ open: false });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const shown: BoardView = companyType === "customer" ? "carrier" : companyType === "combo" ? view : "cargo";
  const title = companyType === "customer" ? t("tabs.trucks") : companyType === "carrier" ? t("tabs.freights") : t("tabs.board");
  const hasToolbar = companyType === "combo" || shown === "cargo";

  return (
    <PageContainer>
      <PageHeader
        title={title}
        actions={
          <>
            <Tooltip content={t("common.notifications")} side="bottom">
              <ButtonLink href="/notifications" variant="tertiary" isIconOnly aria-label={t("common.notifications")}>
                <Bell size={18} aria-hidden />
              </ButtonLink>
            </Tooltip>
            <AddPostButton />
          </>
        }
      />

      {hasToolbar && (
        <StickyToolbar>
          <div className="flex flex-wrap items-center gap-2">
            {companyType === "combo" && (
              <Tabs
                aria-label={t("tabs.board")}
                items={[
                  { value: "cargo", label: t("load.cargoBoard") },
                  { value: "carrier", label: t("load.carrierBoard") },
                ]}
                value={view}
                onValueChange={setView}
                className="w-full lg:w-72"
                fullWidth
              />
            )}
            {shown === "cargo" && (
              <>
                {companyType === "combo" && <ToolbarDivider />}
                {/* Desktop: the route fields inline. The toolbar's own width decides (container
                    query): in the row once it is 72rem wide, else on a row of their own */}
                <div className="hidden min-w-0 lg:block @max-6xl:order-last @max-6xl:basis-full @max-6xl:rounded-2xl @max-6xl:bg-background-secondary @max-6xl:p-1 @6xl:flex-1 @6xl:basis-0">
                  <RouteSearch />
                </div>
                <Button variant="secondary" size="sm" onClick={() => setIsSearchOpen(true)} className="min-w-0 flex-1 justify-start lg:hidden">
                  <Search size={16} aria-hidden /> <span className="truncate">{t("web.searchRoute")}</span>
                </Button>
                <ToolbarDivider />
                <div className="flex items-center gap-1 @max-6xl:ml-auto">
                  <Button variant="ghost" size="sm" onClick={() => setFilters({ open: true, filterId: null })} aria-label={t("common.filters")}>
                    <SlidersHorizontal size={16} aria-hidden /> <span className="max-sm:hidden">{t("common.filters")}</span>
                    {savedFiltersCount > 0 && (
                      <Chip size="sm" color="accent" variant="primary">
                        {savedFiltersCount}
                      </Chip>
                    )}
                  </Button>
                  <SortMenu />
                </div>
              </>
            )}
          </div>
          {shown === "cargo" && (
            <div className="border-t border-border/70 px-1 pt-2 empty:hidden">
              <SavedFiltersBar onEdit={(filterId) => setFilters({ open: true, filterId })} />
            </div>
          )}
        </StickyToolbar>
      )}

      {shown === "cargo" ? (
        <>
          <CargoBoard />
          <FiltersDialog isOpen={filters.open} filterId={filters.filterId} onOpenChange={(open) => setFilters((f) => ({ ...f, open }))} />
          <Dialog isOpen={isSearchOpen} onOpenChange={setIsSearchOpen} variant="sheet" title={t("load.searchLoads")}>
            <RouteSearch layout="stacked" onSearched={() => setIsSearchOpen(false)} />
          </Dialog>
        </>
      ) : (
        <CarrierBoard />
      )}
    </PageContainer>
  );
}

// Thin vertical rule between toolbar groups, once they share one row
function ToolbarDivider() {
  return <span aria-hidden className="hidden h-6 w-px shrink-0 bg-border @6xl:block" />;
}
