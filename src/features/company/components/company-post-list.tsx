"use client";

import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { ArrowUp, BadgeCheck, Box, SearchX, Truck as TruckIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Fragment, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { BoardTile, FilterChips, type FilterChipItem } from "@/components/cargo";
import { PageContainer, PageHeader, RevealToolbar } from "@/components/layout/app-shell";
import { Avatar, Button, ButtonLink, CountBadge, EmptyState, ErrorState, IconBadge, InfiniteLoader, NotFoundState, Skeleton, Surface, Tooltip } from "@/components/ui";
import { TRUCK_TYPE_TONES } from "@/consts";
import { COMPANY_TYPE_MARKS } from "@/features/favorite-companies/consts";
import { pageSpacing } from "@/features/freight/components/details-layout";
import { useIsOnScreen, useIsScrolledFar, useScrollMemory } from "@/helpers/hooks/useListScroll";
import { useNow } from "@/helpers/hooks/useNow";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { daysFrom } from "@/helpers/utils/days";
import { useCompanyProfile } from "../hooks/useCompanyProfile";
import { CompanyContactBar, CompanyContactButton, getCompanyContacts } from "./company-contacts";

type Kind = "load" | "truck";

// The filter in the URL: this, or a truck type
const TODAY = "today";

const KINDS = {
  load: {
    title: "company.activeLoads",
    empty: "company.noActiveLoads",
    today: "web.companyPage.loadsToday",
    other: "web.companyPage.otherLoads",
    otherHint: "web.companyPage.otherLoadsHint",
    board: "/board",
    itemPath: "/freight/",
    icon: Box,
  },
  truck: {
    title: "company.activeTrucks",
    empty: "company.noActiveTrucks",
    today: "web.companyPage.trucksToday",
    other: "web.companyPage.otherTrucks",
    otherHint: "web.companyPage.otherTrucksHint",
    board: "/board?view=carrier",
    itemPath: "/truck/",
    icon: TruckIcon,
  },
} as const;

const grid = "grid grid-cols-1 gap-3 md:grid-cols-2 xl:flex-1 xl:grid-cols-3 tall:gap-4";
// The rows of posts share a desktop's height; the board's strip under them keeps its own
const filledRows = "xl:grid-rows-[repeat(var(--post-rows),minmax(auto,1fr))]";

// Whose list it is and how long: the page's h1 on the accent's tint, with the company's main contact
function ListHead({ kind, total, profile, companyId, action }: { kind: Kind; total?: number; profile?: CompanyProfile; companyId: string; action?: ReactNode }) {
  const { t } = useTranslation();
  const name = profile?.companyName;
  const separator = <span aria-hidden>·</span>;
  return (
    <Surface variant="tint" padding="none" className="flex items-center gap-3.5 p-4 md:gap-5 md:py-3 tall:px-6 tall:py-5">
      {name ? <Avatar name={name} size="band" shape="square" color="solid" /> : <Skeleton className="size-14 shrink-0 rounded-2xl md:size-15 tall:size-20 tall:rounded-3xl" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1 tall:gap-1.5">
        <h1 className="flex items-center justify-between gap-2.5 text-xl font-bold text-foreground max-[23.4rem]:text-lg md:justify-start md:text-2xl">
          <span className="min-w-0">{t(KINDS[kind].title)}</span>
          <CountBadge count={total} max={999} tone="surface" size="lg" />
        </h1>
        {name ? (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
            <span className="flex min-w-0 items-center gap-1.5">
              <Link href={`/company/${companyId}`} className="-my-0.5 min-w-0 rounded-sm py-0.5 font-semibold wrap-break-word text-accent-strong hover:underline">
                {name}
              </Link>
              {profile.userIsActive && (
                <Tooltip content={t("account.verified")} className="flex shrink-0">
                  <BadgeCheck size={16} className="text-accent-strong" aria-label={t("account.verified")} />
                </Tooltip>
              )}
            </span>
            {COMPANY_TYPE_MARKS[profile.companyType] && (
              <span className="flex gap-2.5 max-md:hidden">
                {separator}
                {t(`auth.companyTypes.${profile.companyType}.title`)}
              </span>
            )}
            {profile.city && (
              <span className="flex gap-2.5">
                {separator}
                {profile.city}
              </span>
            )}
          </div>
        ) : (
          <Skeleton className="h-5 w-48 max-w-full" />
        )}
      </div>
      {action}
    </Surface>
  );
}

interface CompanyPostListProps<T> {
  kind: Kind;
  companyId: string;
  query: UseInfiniteQueryResult<InfiniteData<PaginatedResponse<T>>, ApiError>;
  getDate: (post: T) => string;
  renderTile: (post: T, isStacked: boolean) => ReactNode;
}

// All active loads or trucks of one company (web only: the mobile app has no such screen). The API
// neither filters nor sorts them, so the whole list is loaded and filtered here; the filter is in the URL
export function CompanyPostList<T extends { id: string; truckType: string }>({ kind, companyId, query, getDate, renderTile }: CompanyPostListProps<T>) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const now = useNow();
  const { data, error, isPending, isError, refetch, isRefetching, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const { data: profile } = useCompanyProfile(companyId);
  const look = KINDS[kind];

  // Pages can overlap when something is posted meanwhile
  const posts = useMemo(() => [...new Map(data?.pages.flatMap((page) => page.data).map((post) => [post.id, post])).values()], [data]);
  const isToday = (post: T) => now != null && daysFrom(now, getDate(post)) === 0;
  const todayCount = posts.filter(isToday).length;
  const typeCounts = new Map<string, number>();
  for (const { truckType } of posts) typeCounts.set(truckType, (typeCounts.get(truckType) ?? 0) + 1);

  const param = searchParams.get("filter") ?? "";
  const filter = param === TODAY || typeCounts.has(param) ? param : undefined;
  const shown = filter ? posts.filter((post) => (filter === TODAY ? isToday(post) : post.truckType === filter)) : posts;

  const filterRef = useRef<HTMLDivElement>(null);
  const isFilterVisible = useIsOnScreen(filterRef);
  const isFar = useIsScrolledFar();
  useScrollMemory({ key: `company.${companyId}.${kind}.scrollY`, itemPath: look.itemPath, isReady: shown.length > 0 });

  const setFilter = (next?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next) params.set("filter", next);
    else params.delete("filter");
    router.replace(`${pathname}?${params}`, { scroll: false });
    if (!isFilterVisible) window.scrollTo({ top: 0 });
  };

  // Not the final numbers until every page is here
  const count = (value: number) => (hasNextPage ? undefined : value);
  const chipItems: FilterChipItem<string>[] = [{ label: t("web.shipmentsPage.allStatuses"), count: count(posts.length) }];
  if (todayCount || filter === TODAY) chipItems.push({ value: TODAY, label: t(look.today), color: "success", count: count(todayCount) });
  if (typeCounts.size > 1)
    [...typeCounts]
      .sort((a, b) => b[1] - a[1])
      .forEach(([type, amount], i) =>
        chipItems.push({
          value: type,
          label: type === "Refrigerated" ? t("web.loadPage.reeferShort") : getTruckTypeLabel(type, t),
          tone: TRUCK_TYPE_TONES[type] ?? "blue",
          count: count(amount),
          hasDivider: i === 0,
        }),
      );
  const hasChips = chipItems.length > 1;
  const chips = (isSingleLine: boolean) => <FilterChips label={t("common.filters")} items={chipItems} value={filter} onChange={setFilter} isSingleLine={isSingleLine} />;

  const contacts = getCompanyContacts({ phone: profile?.phoneNumber, whatsApp: profile?.whatssAppNumber, viber: profile?.viberNumber, email: profile?.businessEmail });
  const hasContacts = contacts.length > 0;
  const back = { href: `/company/${companyId}`, label: profile?.companyName || t("company.title") };

  if (!companyId || (isError && !posts.length)) {
    const isMissing = !companyId || (!!error && isNotFoundError(error));
    return (
      <PageContainer className={pageSpacing}>
        <PageHeader title={t(look.title)} back={companyId && !isMissing ? back : { href: look.board, label: t("tabs.board") }} />
        {isMissing ? (
          <NotFoundState
            title={t("company.notFound")}
            description={t("web.notFoundLinkDesc")}
            action={
              <ButtonLink href={look.board} variant="primary">
                {t("tabs.board")}
              </ButtonLink>
            }
          />
        ) : (
          <ErrorState title={t("company.loadFailed")} description={error ? getApiErrorMessage(error, t) : undefined} onRetry={() => refetch()} isRetrying={isRefetching} />
        )}
      </PageContainer>
    );
  }

  // Few posts stand in one tall row, each with its drawing under the route
  const isStacked = shown.length <= 3;
  return (
    <PageContainer className={"gap-3.5 lg:gap-3 lg:py-4 tall:gap-4 tall:py-5"}>
      <PageHeader title={[t(look.title), profile?.companyName].filter(Boolean).join(" · ")} back={back} isTitleInContent />
      <ListHead
        kind={kind}
        total={data?.pages[0]?.pagination.total}
        profile={profile}
        companyId={companyId}
        action={hasContacts && <CompanyContactButton contacts={contacts} companyId={companyId} className="max-md:hidden" />}
      />
      <div ref={filterRef} className={hasChips || isPending ? undefined : "hidden"}>
        {isPending ? <Skeleton className="h-9 w-80 max-w-full rounded-3xl" /> : hasChips && chips(false)}
      </div>

      <div className="flex flex-1 flex-col">
        <RevealToolbar isShown={!isFilterVisible && hasChips} label={t("common.filters")}>
          <div className="flex items-center">{chips(true)}</div>
        </RevealToolbar>
        {isPending ? (
          <div className={grid} aria-busy>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="min-h-44 rounded-3xl" />
            ))}
          </div>
        ) : !shown.length && !hasNextPage ? (
          <EmptyState
            icon={<IconBadge icon={filter ? SearchX : look.icon} tone="blue" size="xl" />}
            title={t(filter ? "web.companyPage.emptyFilter" : look.empty)}
            action={
              filter ? (
                <Button variant="secondary" onClick={() => setFilter()}>
                  {t("web.shipmentsPage.showAll")}
                </Button>
              ) : (
                <ButtonLink href={look.board} variant="secondary">
                  {t("web.companyPage.openBoard")}
                </ButtonLink>
              )
            }
          />
        ) : (
          <div className={cn(grid, filledRows, isStacked && "xl:max-h-160")} style={{ "--post-rows": Math.ceil(shown.length / 3) } as CSSProperties}>
            {shown.map((post) => (
              <Fragment key={post.id}>{renderTile(post, isStacked)}</Fragment>
            ))}
            {hasNextPage ? (
              <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={false} />
            ) : (
              <BoardTile kind={kind} href={look.board} title={t(look.other)} description={t(look.otherHint)} action={t("web.companyPage.openBoard")} count={shown.length} />
            )}
          </div>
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
            className="fixed right-4 bottom-[calc(var(--mobile-tabbar-height)+1rem+var(--bottom-bar-height,0px)+env(safe-area-inset-bottom))] z-(--z-sidebar) lg:right-8 lg:bottom-8"
          >
            <ArrowUp size={18} aria-hidden />
          </Button>
        </Tooltip>
      )}
      {hasContacts && <CompanyContactBar contacts={contacts} companyId={companyId} name={back.label} />}
    </PageContainer>
  );
}
