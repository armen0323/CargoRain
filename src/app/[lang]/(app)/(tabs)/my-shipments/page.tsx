"use client";

import { ArrowUp, HandCoins, Package, Plus, Truck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader, RevealToolbar } from "@/components/layout/app-shell";
import { Button, ButtonLink, Surface, Tabs, Tooltip } from "@/components/ui";
import { PostLink } from "@/features/board/components/post-link";
import { ActiveMyLoadsCount, MyLoads } from "@/features/my-shipments/components/my-loads";
import { ActiveMyTrucksCount, MyTrucks } from "@/features/my-shipments/components/my-trucks";
import { isCargoStatus, isTruckStatus, StatusFilter } from "@/features/my-shipments/components/status-filter";
import useShipmentsTitleKey from "@/features/my-shipments/hooks/useShipmentsTitleKey";
import { useIsOnScreen, useIsScrolledFar } from "@/helpers/hooks/useListScroll";
import { useAuthStore } from "@/store/auth.store";
import { usePathname, useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";

type View = "loads" | "trucks";

// Mobile: app/(tabs)/my-shipments.tsx. What the company posted: customers
// their loads, carriers their trucks, combo companies both (tabs). Looks and
// scrolls as the Board: tabs and status chips on the accent's tint, the Board's
// rows under it, and a one-line bar once the tint has scrolled away. The tab and
// the status live in the URL (?view=trucks&status=active), so Back keeps them.
export default function MyShipmentsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const titleKey = useShipmentsTitleKey();
  const companyType = useAuthStore((s) => s.user?.companyType);
  const view: View = searchParams.get("view") === "trucks" ? "trucks" : "loads";
  const shown: View = companyType === "carrier" ? "trucks" : companyType === "combo" ? view : "loads";
  const statusParam = FEATURES.myPostsStatusFilter ? searchParams.get("status") : null;
  const loadStatus = isCargoStatus(statusParam) ? statusParam : undefined;
  const truckStatus = isTruckStatus(statusParam) ? statusParam : undefined;

  const filterRef = useRef<HTMLDivElement>(null);
  const isFilterVisible = useIsOnScreen(filterRef);
  const isFar = useIsScrolledFar();

  const show = (nextView: View, status?: string) => {
    const params = new URLSearchParams();
    if (nextView === "trucks") params.set("view", "trucks");
    if (status) params.set("status", status);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    if (!isFilterVisible) window.scrollTo({ top: 0 });
  };

  const tabs = companyType === "combo" && (
    <Tabs
      aria-label={t(titleKey)}
      items={[
        {
          value: "loads",
          label: (
            <>
              <Package size={16} aria-hidden /> {t("tabs.freights")}
            </>
          ),
        },
        {
          value: "trucks",
          label: (
            <>
              <Truck size={16} aria-hidden /> {t("tabs.trucks")}
            </>
          ),
        },
      ]}
      value={view}
      onValueChange={(next: View) => show(next)}
      fullWidth
      className="md:w-auto"
    />
  );
  const statusFilter = (isSingleLine: boolean) =>
    FEATURES.myPostsStatusFilter && (
      <StatusFilter kind={shown} value={shown === "trucks" ? truckStatus : loadStatus} onChange={(status) => show(shown, status)} isSingleLine={isSingleLine} />
    );
  // One kind of posts and no status chips: nothing to choose
  const hasFilter = !!tabs || FEATURES.myPostsStatusFilter;
  // The primary action posts what the page lists
  const addButton = (size: "sm" | "md") => (
    <PostLink size={size} kind={shown === "trucks" ? "truck" : "load"}>
      <Plus size={18} aria-hidden /> {t(shown === "trucks" ? "load.addTruck" : "myShipments.postLoad")}
    </PostLink>
  );

  return (
    <PageContainer>
      <PageHeader
        title={t(titleKey)}
        description={FEATURES.boardCounts && (shown === "trucks" ? <ActiveMyTrucksCount /> : <ActiveMyLoadsCount />)}
        actions={
          <>
            {/* Every offer, received and sent; on a desktop it is in the sidebar */}
            <ButtonLink href="/offers" variant="secondary" className="lg:hidden max-sm:px-3.5" aria-label={t("offers.title")}>
              <HandCoins size={18} aria-hidden /> <span className="max-sm:hidden">{t("offers.title")}</span>
            </ButtonLink>
            {addButton("md")}
          </>
        }
      />

      <div ref={filterRef}>
        {hasFilter && (
          <Surface variant="tint" className="flex flex-col gap-3.5">
            {tabs && <div className="flex">{tabs}</div>}
            {statusFilter(false)}
          </Surface>
        )}
      </div>

      <section aria-label={t(titleKey)}>
        <RevealToolbar isShown={hasFilter && !isFilterVisible} label={t(titleKey)}>
          <div className="flex items-center gap-2">
            {tabs && <div className={FEATURES.myPostsStatusFilter ? "hidden shrink-0 @4xl:block" : "min-w-0 flex-1 md:flex-none"}>{tabs}</div>}
            {statusFilter(true)}
            <div className="ml-auto hidden shrink-0 @2xl:block">{addButton("sm")}</div>
          </div>
        </RevealToolbar>
        {shown === "trucks" ? <MyTrucks status={truckStatus} onShowAll={() => show(shown)} /> : <MyLoads status={loadStatus} onShowAll={() => show(shown)} />}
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
    </PageContainer>
  );
}
