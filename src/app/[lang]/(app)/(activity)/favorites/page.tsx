"use client";

import { ArrowUp, Package, Truck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FilterChips, type FilterChipItem } from "@/components/cargo";
import { PageContainer, PageHeader, RevealToolbar } from "@/components/layout/app-shell";
import { Button, ErrorState, Surface, Tabs, ToneDot, Tooltip } from "@/components/ui";
import { BoardSkeleton } from "@/features/board/components/cargo-board";
import { FavoriteLoadItem, FavoriteTruckItem } from "@/features/favorites/components/favorite-post";
import { FavoritesList } from "@/features/favorites/components/favorites-list";
import { FavoritesSortMenu } from "@/features/favorites/components/favorites-sort-menu";
import useFavoriteCargos from "@/features/favorites/hooks/useFavoriteCargos";
import useFavoriteTrucks from "@/features/favorites/hooks/useFavoriteTrucks";
import useRemoveFavorites, { type FavoriteKind } from "@/features/favorites/hooks/useRemoveFavorites";
import { useIsOnScreen, useIsScrolledFar, useScrollMemory } from "@/helpers/hooks/useListScroll";
import { useNow } from "@/helpers/hooks/useNow";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { parsePrice } from "@/helpers/utils/cargo-format";
import { compareFavorites, isFavoriteFilter, isFavoriteSort, isSoon, matchesFavoriteFilter, type FavoriteFacts, type FavoriteFilter } from "@/helpers/utils/favorites";
import { useAuthStore } from "@/store/auth.store";
import { usePathname, useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";

type Post = { facts: FavoriteFacts; item: { kind: "loads"; cargo: FavoriteCargo } | { kind: "trucks"; truck: FavoriteTruck } };

const uniqueById = <T extends { id: string }>(items: T[]) => [...new Map(items.map((item) => [item.id, item])).values()];

// Opened from the list: a post, or its company
const ITEM_PATHS: Record<FavoriteKind, string[]> = { loads: ["/freight/", "/company/"], trucks: ["/truck/", "/company/"] };

// Mobile: app/(activity)/favorites.tsx. Loads for everyone; combo companies also save
// trucks. Looks and scrolls as the Board: tabs and quick filters on the accent's tint, the
// Board's rows with the nearest day first, then the posts that are no longer active. The
// API neither filters nor sorts favorites, so the whole list is loaded and both happen
// here. The choices live in the URL (?view=trucks&filter=soon&sort=price), so Back keeps them.
export default function FavoritesPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const now = useNow();
  // Carriers save loads, customers trucks, combo companies both
  const companyType = useAuthStore((s) => s.user?.companyType);
  const isCombo = companyType === "combo";
  const kind: FavoriteKind = companyType === "customer" || (isCombo && searchParams.get("view") === "trucks") ? "trucks" : "loads";
  const isTrucks = kind === "trucks";
  const hasTools = FEATURES.favoritesTools;
  const filterParam = hasTools ? searchParams.get("filter") : null;
  const filter = isFavoriteFilter(filterParam) ? filterParam : undefined;
  const sortParam = searchParams.get("sort");
  // Without the menu: last saved first, as the server sends them
  const sort = !hasTools ? "saved" : isFavoriteSort(sortParam) ? sortParam : "day";

  const loadsQuery = useFavoriteCargos(companyType !== "customer");
  const trucksQuery = useFavoriteTrucks(isCombo || companyType === "customer");
  const { error, isPending, isError, refetch, isRefetching, hasNextPage, isFetchingNextPage, fetchNextPage } = isTrucks ? trucksQuery : loadsQuery;
  const { mutate: remove } = useRemoveFavorites(kind);

  const loadPages = loadsQuery.data?.pages;
  const truckPages = trucksQuery.data?.pages;
  const saved = useMemo<Post[]>(
    () =>
      isTrucks
        ? uniqueById(truckPages?.flatMap((page) => page.data) ?? []).map((truck) => ({
            facts: {
              id: truck.id,
              date: truck.departureDate,
              price: parsePrice(truck.price),
              favoritedAt: truck.favoritedAt,
              isActive: !truck.status || truck.status === "active",
            },
            item: { kind: "trucks", truck },
          }))
        : uniqueById(loadPages?.flatMap((page) => page.data) ?? []).map((cargo) => ({
            facts: {
              id: cargo.id,
              date: cargo.pickUpDate,
              price: parsePrice(cargo.price),
              favoritedAt: cargo.favoritedAt,
              isActive: !cargo.status || cargo.status === "active",
            },
            item: { kind: "loads", cargo },
          })),
    [isTrucks, loadPages, truckPages],
  );
  const shown = useMemo(() => {
    const compare = compareFavorites(sort);
    return saved.filter((post) => matchesFavoriteFilter(post.facts, filter, now)).sort((a, b) => compare(a.facts, b.facts));
  }, [saved, filter, sort, now]);
  const soonCount = saved.filter((post) => isSoon(post.facts, now)).length;
  const pricedCount = saved.filter((post) => post.facts.price != null).length;
  const inactiveCount = saved.filter((post) => !post.facts.isActive).length;
  useScrollMemory({
    key: `favorites.${kind}.scrollY`,
    itemPath: ITEM_PATHS[kind],
    exceptPath: isTrucks ? "/truck/add-truck" : "/freight/add-freight",
    isReady: shown.length > 0,
  });

  const filterRef = useRef<HTMLDivElement>(null);
  const isFilterVisible = useIsOnScreen(filterRef);
  const isFar = useIsScrolledFar();

  const setQuery = (changes: { view?: string; filter?: string; sort?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    if (!isFilterVisible) window.scrollTo({ top: 0 });
  };

  const tabLabel = (icon: React.ReactNode, label: string, count?: number) => (
    <>
      {icon} {label}
      {FEATURES.boardCounts && count != null && <span className="text-sm font-normal tabular-nums">{count}</span>}
    </>
  );
  const tabs = isCombo && (
    <Tabs
      aria-label={t("tabs.favorites")}
      items={[
        { value: "loads", label: tabLabel(<Package size={16} aria-hidden />, t("load.cargoBoard"), loadPages?.[0]?.pagination.total) },
        { value: "trucks", label: tabLabel(<Truck size={16} aria-hidden />, t("tabs.trucks"), truckPages?.[0]?.pagination.total) },
      ]}
      value={kind}
      onValueChange={(next: FavoriteKind) => setQuery({ view: next === "trucks" ? next : undefined, filter: undefined })}
      fullWidth
      className="md:w-auto"
    />
  );

  const filterItems: FilterChipItem<FavoriteFilter>[] = [
    { label: t("web.shipmentsPage.allStatuses"), count: saved.length },
    { value: "soon", label: t(isTrucks ? "web.favoritesPage.filterSoonTrucks" : "web.favoritesPage.filterSoonLoads"), color: "success", count: soonCount },
    { value: "priced", label: t("web.favoritesPage.filterPriced"), color: "accent", count: pricedCount },
  ];
  if (inactiveCount || filter === "inactive") filterItems.push({ value: "inactive", label: t("web.favoritesPage.inactive"), color: "default", count: inactiveCount });
  const chips = (isSingleLine: boolean) => (
    <FilterChips label={t("common.filters")} items={filterItems} value={filter} onChange={(next) => setQuery({ filter: next })} isSingleLine={isSingleLine} />
  );
  const sortMenu = (isCompact: boolean) => (
    <FavoritesSortMenu kind={kind} value={sort} onChange={(next) => setQuery({ sort: next === "day" ? undefined : next })} isCompact={isCompact} />
  );

  return (
    <PageContainer>
      <PageHeader
        title={t("tabs.favorites")}
        description={
          hasTools && soonCount > 0 ? (
            <span className="inline-flex items-center gap-2">
              <ToneDot tone="green" />
              {t(isTrucks ? "web.favoritesPage.soonTrucks" : "web.favoritesPage.soonLoads", { count: soonCount })}
            </span>
          ) : undefined
        }
      />

      <div ref={filterRef}>
        {(tabs || (hasTools && saved.length > 0)) && (
          <Surface variant="tint" className="flex flex-col gap-3.5">
            {tabs && <div className="flex">{tabs}</div>}
            {hasTools && saved.length > 0 && chips(false)}
          </Surface>
        )}
      </div>

      <div>
        <RevealToolbar isShown={(!!tabs || hasTools) && !isFilterVisible && saved.length > 0} label={t("common.filters")}>
          <div className="flex items-center gap-2">
            {tabs && <div className={hasTools ? "hidden shrink-0 @4xl:block" : "min-w-0 flex-1 md:flex-none"}>{tabs}</div>}
            {hasTools && chips(true)}
            {hasTools && <div className="hidden shrink-0 @2xl:block">{sortMenu(true)}</div>}
          </div>
        </RevealToolbar>
        {isPending ? (
          <BoardSkeleton />
        ) : isError && !saved.length ? (
          <ErrorState
            title={t(isTrucks ? "truck.favoritesLoadFailed" : "load.favoritesLoadFailed")}
            description={getApiErrorMessage(error, t)}
            onRetry={() => refetch()}
            isRetrying={isRefetching}
          />
        ) : (
          <FavoritesList
            kind={kind}
            posts={shown}
            isEmpty={!saved.length}
            renderItem={(item, layout, isActive) =>
              item.kind === "loads" ? (
                <FavoriteLoadItem cargo={item.cargo} layout={layout} isActive={isActive} onRemove={() => remove([item.cargo.id])} />
              ) : (
                <FavoriteTruckItem truck={item.truck} layout={layout} isActive={isActive} onRemove={() => remove([item.truck.id])} />
              )
            }
            sortMenu={hasTools && sortMenu(false)}
            onShowAll={() => setQuery({ filter: undefined })}
            onRemove={remove}
            loader={{ hasNextPage, isFetchingNextPage, fetchNextPage }}
          />
        )}
      </div>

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
    </PageContainer>
  );
}
