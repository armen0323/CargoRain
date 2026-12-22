"use client";

import { LayoutList, Package, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { FilterChip, PlacesMap, toBoardPlace, type MapPlace, type MapRoute } from "@/components/cargo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, EmptyState, ErrorState, InfiniteLoader, Tabs, ToneDot } from "@/components/ui";
import useRoutePreview from "@/features/freight/hooks/useRoutePreview";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { defaultFilterValues, toBoardQuery, toTruckBoardQuery } from "@/helpers/utils/board-filters";
import { useAuthStore } from "@/store/auth.store";
import { useBoardFiltersStore, type BoardKind } from "@/store/board-filters.store";
import { useMapExplorerStore } from "@/store/map-explorer.store";
import { useSettingsStore } from "@/store/settings.store";
import { useMapLoads, useMapTrucks, type MapPost } from "../hooks/useMapPosts";
import { getPlaceId, usePlacePoints, type NamedPlace } from "../hooks/usePlacePoints";
import { MapPostItem, MapPostsSkeleton } from "./map-post-item";
import { MapSearch } from "./map-search";
import { MapSelection } from "./map-selection";

// From lg the list and the map share one screen, each with its own scroll and zoom;
// below it the page itself scrolls, so the map leaves plain scrolling to it
const DESKTOP = "(min-width: 64rem)";
const subscribeDesktop = (onChange: () => void) => {
  const media = window.matchMedia(DESKTOP);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );

// The camera keeps clear of the chosen post's card, which lies over the map only on desktop
const MAP_PADDING = { top: 64, right: 72, bottom: 72, left: 72 };
const CARD_PADDING = { top: 64, right: 88, bottom: 168, left: 88 };

// The Board on a map (mobile's map screen has no posts yet): a pin per pick-up place,
// the posts beside it, and the chosen one's truck route with its distance and drive time
export function MapExplorer() {
  const { t } = useTranslation();
  const router = useRouter();
  const companyType = useAuthStore((s) => s.user?.companyType);
  const { board: chosenBoard, pickup, delivery, set } = useMapExplorerStore();
  const saveFilter = useBoardFiltersStore((s) => s.saveFilter);
  const board: BoardKind = companyType === "customer" ? "truck" : companyType === "carrier" ? "cargo" : (chosenBoard ?? "cargo");
  const [total, setTotal] = useState<number>();

  const values = useMemo(() => (pickup || delivery ? { ...defaultFilterValues(), pickup, delivery } : undefined), [pickup, delivery]);
  // The Board opens on the same route
  const openBoard = () => {
    if (values) saveFilter(board, values);
    router.push(board === "truck" ? "/board?view=carrier" : "/board");
  };

  const search = (
    <MapSearch
      board={board}
      pickup={pickup}
      delivery={delivery}
      onChange={(route) => set({ ...route, selectedId: null, placeId: null })}
      tabs={
        companyType === "combo" && (
          <Tabs
            aria-label={t("tabs.map")}
            fullWidth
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
                value: "truck",
                label: (
                  <>
                    <Truck size={16} aria-hidden /> {t("load.carrierBoard")}
                  </>
                ),
              },
            ]}
            value={board}
            onValueChange={(next) => {
              if (next === board) return;
              setTotal(undefined);
              set({ board: next, selectedId: null, placeId: null });
            }}
          />
        )
      }
    />
  );

  return (
    <PageContainer className="lg:h-dvh lg:min-h-160 lg:flex-none lg:gap-5 lg:py-6">
      <PageHeader
        title={t("tabs.map")}
        description={
          total != null ? (
            <span className="inline-flex items-center gap-2">
              <ToneDot tone="green" />
              {t(board === "truck" ? "web.boardPage.activeTrucks" : "web.boardPage.activeLoads", { count: total })}
            </span>
          ) : undefined
        }
        actions={
          <Button variant="tertiary" size="sm" onClick={openBoard}>
            <LayoutList size={16} aria-hidden /> {t("web.mapPage.openBoard")}
          </Button>
        }
      />
      {board === "truck" ? <TrucksMap search={search} values={values} onTotal={setTotal} /> : <LoadsMap search={search} values={values} onTotal={setTotal} />}
    </PageContainer>
  );
}

interface BoardMapProps {
  search: React.ReactNode;
  values?: BoardFilterValues;
  onTotal: (total: number | undefined) => void;
}

function LoadsMap({ values, ...props }: BoardMapProps) {
  const filters = useMemo(() => toBoardQuery(values), [values]);
  return <MapView board="cargo" query={useMapLoads(filters)} isFiltered={!!values} {...props} />;
}

function TrucksMap({ values, ...props }: BoardMapProps) {
  const filters = useMemo(() => toTruckBoardQuery(values), [values]);
  return <MapView board="truck" query={useMapTrucks(filters)} isFiltered={!!values} {...props} />;
}

interface MapViewProps {
  board: BoardKind;
  search: React.ReactNode;
  query: ReturnType<typeof useMapLoads> | ReturnType<typeof useMapTrucks>;
  isFiltered: boolean;
  onTotal: (total: number | undefined) => void;
}

function MapView({ board, search, query, isFiltered, onTotal }: MapViewProps) {
  const { t } = useTranslation();
  const locale = useSettingsStore((s) => s.locale);
  const isDesktop = useIsDesktop();
  const mapRef = useRef<HTMLDivElement>(null);
  const { selectedId, placeId, set } = useMapExplorerStore();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { posts, total, error, isPending, isError, isRefetching, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => onTotal(total), [onTotal, total]);

  const selected = posts.find((post) => post.id === selectedId);
  // Every pick-up place, plus where the chosen post goes
  const named = useMemo<NamedPlace[]>(() => [...posts.map((post) => post.from), ...(selected?.to ? [selected.to] : [])], [posts, selected]);
  const { byId: points, isPending: isPlacing } = usePlacePoints(named);

  const places = useMemo<MapPlace[]>(() => {
    const byPlace = new Map<string, MapPlace>();
    for (const { from } of posts) {
      const id = getPlaceId(from);
      const known = byPlace.get(id);
      const point = points.get(id);
      if (known) known.count += 1;
      else if (point) byPlace.set(id, { id, ...point, name: toBoardPlace(from, locale, t).name, count: 1 });
    }
    return [...byPlace.values()];
  }, [posts, points, locale, t]);

  const fromPoint = selected && points.get(getPlaceId(selected.from));
  const toPoint = selected?.to && points.get(getPlaceId(selected.to));
  const { data: road, error: roadError } = useRoutePreview(fromPoint ?? undefined, toPoint ?? undefined);
  const fromLabel = selected ? toBoardPlace(selected.from, locale, t).name : "";
  const toLabel = selected?.to ? toBoardPlace(selected.to, locale, t).name : t("truck.anyDirection");
  const geometry = road?.status === "ok" ? road.geometry : null;
  const route = useMemo<MapRoute | null>(
    () => (fromPoint ? { from: fromPoint, to: toPoint, fromLabel, toLabel: toPoint ? toLabel : undefined, geometry } : null),
    [fromPoint, toPoint, fromLabel, toLabel, geometry],
  );

  const activePlace = places.find((place) => place.id === placeId);
  const shown = activePlace ? posts.filter((post) => getPlaceId(post.from) === activePlace.id) : posts;
  const missing = isPlacing ? 0 : posts.filter((post) => !points.get(getPlaceId(post.from))).length;

  const select = (post: MapPost) => {
    set({ selectedId: post.id === selectedId ? null : post.id });
    // Phones: the map is above the list
    if (!isDesktop && post.id !== selectedId) mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const selectPlace = (id: string) => {
    const here = posts.filter((post) => getPlaceId(post.from) === id);
    // One post opens its route at once; several are listed first
    set(here.length === 1 ? { selectedId: here[0].id, placeId: null } : { selectedId: null, placeId: id });
  };

  const list = () => {
    if (isPending) return <MapPostsSkeleton />;
    if (isError && !posts.length) {
      return (
        <ErrorState
          title={t(board === "truck" ? "truck.boardLoadFailed" : "load.boardLoadFailed")}
          description={getApiErrorMessage(error, t)}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      );
    }
    if (!posts.length) {
      if (board === "truck") return <EmptyState title={t(isFiltered ? "truck.noMatchingTrucksTitle" : "truck.noTrucksTitle")} description={t("web.mapPage.emptyHint")} />;
      return <EmptyState title={t(isFiltered ? "load.noMatchingLoadsTitle" : "load.noLoadsTitle")} description={t("web.mapPage.emptyHint")} />;
    }
    return (
      <div className="flex flex-col gap-2.5">
        {shown.map((post) => (
          <MapPostItem
            key={post.id}
            post={post}
            isSelected={post.id === selectedId}
            onSelect={() => select(post)}
            onHover={(isOver) => setHoveredId(isOver ? getPlaceId(post.from) : null)}
          />
        ))}
        {!activePlace && <InfiniteLoader hasNextPage={!!hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={false} />}
      </div>
    );
  };

  return (
    <div className="grid min-h-0 flex-1 gap-4 max-lg:content-start lg:grid-cols-[23rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-5">
      {search}
      <div ref={mapRef} className="relative flex min-w-0 scroll-mt-18 flex-col gap-3 lg:row-span-2">
        <PlacesMap
          places={places}
          activeId={selected ? getPlaceId(selected.from) : placeId}
          hoveredId={hoveredId}
          onSelect={selectPlace}
          route={route}
          gestures={isDesktop ? "free" : "cooperative"}
          padding={isDesktop && route ? CARD_PADDING : MAP_PADDING}
          aria-label={t("tabs.map")}
          className="h-[min(26rem,55dvh)] lg:h-auto lg:min-h-0 lg:flex-1"
        />
        {!selected && (missing > 0 || isPlacing) && posts.length > 0 && (
          <p role="status" className="absolute top-3 left-3 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-muted shadow-surface">
            {isPlacing ? t("web.mapPage.placing") : t("web.mapPage.missing", { count: missing })}
          </p>
        )}
        {selected && (
          // The corner on the right keeps the map's credits in sight
          <div className="lg:absolute lg:bottom-4 lg:left-4 lg:right-14">
            <MapSelection
              key={selected.id}
              post={selected}
              fromLabel={fromLabel}
              toLabel={toLabel}
              route={road}
              error={roadError}
              isUnplaced={!isPlacing && (!fromPoint || (!!selected.to && !toPoint))}
              onClose={() => set({ selectedId: null })}
            />
          </div>
        )}
      </div>
      <section aria-label={t(board === "truck" ? "load.carrierBoard" : "load.cargoBoard")} className="flex min-h-0 min-w-0 flex-col gap-3">
        {activePlace && (
          <div className="flex">
            <FilterChip
              label={`${activePlace.name} · ${activePlace.count}`}
              isActive
              onSelect={() => set({ placeId: null })}
              onRemove={() => set({ placeId: null })}
              removeLabel={t("common.clear")}
            />
          </div>
        )}
        <div className="min-h-0 lg:-mr-3 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-3 lg:pb-1">{list()}</div>
      </section>
    </div>
  );
}
