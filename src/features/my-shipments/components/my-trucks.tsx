"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostRow, TruckStatusChip, useTruckPost } from "@/components/cargo";
import { Button, EmptyState, ErrorState, InfiniteLoader, ToneDot } from "@/components/ui";
import { AUTO_PAGES, boardCards, boardList, BoardSkeleton } from "@/features/board/components/cargo-board";
import { useScrollMemory } from "@/helpers/hooks/useListScroll";
import useMyTrucks from "@/features/truck/hooks/useMyTrucks";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { TruckActionsMenu } from "@/features/truck/components/truck-actions-menu";
import { PostLink } from "@/features/board/components/post-link";
import { PostLinks, useTruckLinks } from "./post-links";
import { LIVE_LISTING_MS } from "@/helpers/utils/live-polling";
import { FEATURES } from "@/consts/features";

// The list reloads by itself while it is open (mobile: every 30 s)
const LIVE = { every: LIVE_LISTING_MS };

function MyTruckItem({ truck, layout }: { truck: Truck; layout: "row" | "card" }) {
  const post = useTruckPost(truck);
  const links = useTruckLinks(truck);
  const Post = layout === "row" ? BoardPostRow : BoardPostCard;
  return (
    <Post
      post={post}
      status={truck.status && <TruckStatusChip status={truck.status} />}
      trailing={<TruckActionsMenu truck={truck} />}
      footer={links.length > 0 && <PostLinks links={links} />}
    />
  );
}

// "● 2 active" under the page title
export function ActiveMyTrucksCount() {
  const { t } = useTranslation();
  const total = useMyTrucks("active").data?.pages[0]?.pagination.total;
  if (total == null) return null;
  return (
    <span className="inline-flex items-center gap-2">
      <ToneDot tone="green" />
      {t("web.boardPage.activeTrucks", { count: total })}
    </span>
  );
}

// The company's posted trucks (carriers, and combo's Trucks tab), from GET /truck/my-trucks,
// laid out as MyLoads
export function MyTrucks({ status, onShowAll }: { status?: TruckStatus; onShowAll: () => void }) {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyTrucks(status, LIVE);
  const trucks = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
  const total = data?.pages[0]?.pagination.total;
  useScrollMemory({ key: "my-shipments.trucks.scrollY", itemPath: "/truck/", exceptPath: "/truck/add-truck", isReady: trucks.length > 0 });

  if (isPending) return <BoardSkeleton />;
  if (isError && !trucks.length) return <ErrorState title={t("truck.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!trucks.length) {
    return status ? (
      <EmptyState
        title={t("web.shipmentsPage.emptyStatusTitle")}
        description={t("web.shipmentsPage.emptyStatusDesc")}
        action={
          <Button variant="secondary" onClick={onShowAll}>
            {t("web.shipmentsPage.showAll")}
          </Button>
        }
      />
    ) : (
      <EmptyState
        title={t("truck.emptyTitle")}
        description={t("truck.emptyDesc")}
        action={
          <PostLink kind="truck" variant="secondary">
            <Plus size={18} aria-hidden /> {t("load.addTruck")}
          </PostLink>
        }
      />
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {FEATURES.boardCounts && <h2 className="text-lg font-semibold text-foreground">{t("web.boardPage.trucksCount", { count: total ?? trucks.length })}</h2>}
      <div className={boardCards}>
        {trucks.map((truck) => (
          <MyTruckItem key={truck.id} truck={truck} layout="card" />
        ))}
      </div>
      <div className={boardList}>
        {trucks.map((truck) => (
          <MyTruckItem key={truck.id} truck={truck} layout="row" />
        ))}
      </div>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
    </div>
  );
}
