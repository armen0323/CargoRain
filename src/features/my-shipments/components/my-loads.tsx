"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BoardPostCard, BoardPostRow, CargoStatusChip, useLoadPost } from "@/components/cargo";
import { Button, EmptyState, ErrorState, InfiniteLoader, ToneDot } from "@/components/ui";
import { AUTO_PAGES, boardCards, boardList, BoardSkeleton } from "@/features/board/components/cargo-board";
import { useScrollMemory } from "@/helpers/hooks/useListScroll";
import useMyCargos from "@/features/my-shipments/hooks/useMyCargos";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { PostLink } from "@/features/board/components/post-link";
import { LoadActions } from "./load-actions";
import { PostLinks, useLoadLinks } from "./post-links";
import { LIVE_LISTING_MS } from "@/helpers/utils/live-polling";
import { FEATURES } from "@/consts/features";

// The list reloads by itself while it is open (mobile: every 30 s)
const LIVE = { every: LIVE_LISTING_MS };

function MyLoadItem({ cargo, layout }: { cargo: MyCargo; layout: "row" | "card" }) {
  const post = useLoadPost(cargo);
  const links = useLoadLinks(cargo);
  const Post = layout === "row" ? BoardPostRow : BoardPostCard;
  return <Post post={post} status={<CargoStatusChip status={cargo.status} />} trailing={<LoadActions cargo={cargo} />} footer={links.length > 0 && <PostLinks links={links} />} />;
}

// "● 2 active" under the page title
export function ActiveMyLoadsCount() {
  const { t } = useTranslation();
  const total = useMyCargos("active").data?.pages[0]?.pagination.total;
  if (total == null) return null;
  return (
    <span className="inline-flex items-center gap-2">
      <ToneDot tone="green" />
      {t("web.boardPage.activeLoads", { count: total })}
    </span>
  );
}

// The company's posted loads (mobile: my-shipments/my-loads-list.tsx), from GET /cargo/my-cargos,
// laid out as the Board's rows and cards: the status stands where the Board shows the company
export function MyLoads({ status, onShowAll }: { status?: CargoStatus; onShowAll: () => void }) {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyCargos(status, LIVE);
  const cargos = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
  const total = data?.pages[0]?.pagination.total;
  useScrollMemory({ key: "my-shipments.loads.scrollY", itemPath: "/freight/", exceptPath: "/freight/add-freight", isReady: cargos.length > 0 });

  if (isPending) return <BoardSkeleton />;
  if (isError && !cargos.length)
    return <ErrorState title={t("myShipments.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  if (!cargos.length) {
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
        title={t("myShipments.emptyTitle")}
        description={t("myShipments.emptyDesc")}
        action={
          <PostLink kind="load" variant="secondary">
            <Plus size={18} aria-hidden /> {t("myShipments.postLoad")}
          </PostLink>
        }
      />
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {FEATURES.boardCounts && <h2 className="text-lg font-semibold text-foreground">{t("web.boardPage.loadsCount", { count: total ?? cargos.length })}</h2>}
      <div className={boardCards}>
        {cargos.map((cargo) => (
          <MyLoadItem key={cargo.id} cargo={cargo} layout="card" />
        ))}
      </div>
      <div className={boardList}>
        {cargos.map((cargo) => (
          <MyLoadItem key={cargo.id} cargo={cargo} layout="row" />
        ))}
      </div>
      <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={(data?.pages.length ?? 0) < AUTO_PAGES} />
    </div>
  );
}
