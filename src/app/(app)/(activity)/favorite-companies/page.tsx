"use client";

import { ArrowDownWideNarrow, ArrowRight, ArrowUp, Check, Heart, LayoutList, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FilterChips, type FilterChipItem } from "@/components/cargo";
import { PageContainer, PageHeader, RevealToolbar } from "@/components/layout/app-shell";
import { Button, ButtonLink, EmptyState, ErrorState, IconBadge, IconTile, InfiniteLoader, Menu, SearchField, Surface, Tooltip } from "@/components/ui";
import {
  FavoriteCompaniesEmpty,
  FavoriteCompanyCard,
  FavoriteCompanyCardSkeleton,
  favoriteCompanyGrid,
  FindCompanyCard,
} from "@/features/favorite-companies/components/favorite-company-card";
import {
  ALL_COMPANIES_MARK,
  COMPANY_TYPE_MARKS,
  COMPANY_TYPES,
  FAVORITE_COMPANY_SORTS,
  isCompanyType,
  matchesCompanySearch,
  type FavoriteCompanySort,
} from "@/features/favorite-companies/consts";
import useFavoriteCompanies from "@/features/favorite-companies/hooks/useFavoriteCompanies";
import useRemoveFavoriteCompany from "@/features/favorite-companies/hooks/useRemoveFavoriteCompany";
import { useIsOnScreen, useIsScrolledFar, useScrollMemory } from "@/helpers/hooks/useListScroll";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { defaultFilterValues } from "@/helpers/utils/board-filters";
import { useAuthStore } from "@/store/auth.store";
import { useBoardFiltersStore } from "@/store/board-filters.store";

// One mark = a company in one person's list; a company in two lists comes twice
const markKey = (company: FavoriteCompany) => `${company.id}:${company.addedBy?.memberId ?? "business"}`;

// Mobile: app/(activity)/favorite-companies.tsx. Each person has their own list; the
// business account and admins see every list of the company. On the accent's tint: a tile
// per company type, the search and a way to these companies' posts on the Board; then the
// companies as cards. The API neither filters nor sorts this list, so all of it is loaded
// and both happen here. The choices live in the URL (?type=carrier&sort=name&q=lars), so
// Back keeps them
export default function FavoriteCompaniesPage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const account = useAuthStore((s) => s.user?.account);
  // null = the business account, else the signed-in member's id
  const myMemberId = account && account.role !== "business" ? account.id : null;
  // A customer's Board lists trucks, everyone else's opens on loads
  const isCustomer = useAuthStore((s) => s.user?.companyType === "customer");
  const saveFilter = useBoardFiltersStore((s) => s.saveFilter);
  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useFavoriteCompanies();
  const { mutate: removeFavorite } = useRemoveFavoriteCompany();

  const typeParam = searchParams.get("type");
  const type = isCompanyType(typeParam) ? typeParam : undefined;
  const sort: FavoriteCompanySort = searchParams.get("sort") === "name" ? "name" : "saved";
  const [search, setSearch] = useState(searchParams.get("q") ?? "");

  const companies = useMemo(() => [...new Map((data?.pages.flatMap((page) => page.data) ?? []).map((company) => [markKey(company), company])).values()], [data]);
  const shown = useMemo(() => {
    const matching = companies.filter((company) => (!type || company.companyType === type) && matchesCompanySearch(company, search));
    return sort === "name" ? matching.sort((a, b) => a.companyName.localeCompare(b.companyName, i18n.language)) : matching;
  }, [companies, type, search, sort, i18n.language]);

  useScrollMemory({ key: "favoriteCompanies.scrollY", itemPath: "/company/", isReady: shown.length > 0 });
  const filterRef = useRef<HTMLDivElement>(null);
  const isFilterVisible = useIsOnScreen(filterRef);
  const isFar = useIsScrolledFar();

  // Only this page reads these, so the URL changes without a navigation
  const setQuery = (changes: Record<string, string | undefined>) => {
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const setType = (next?: CompanyType) => {
    setQuery({ type: next });
    if (!isFilterVisible) window.scrollTo({ top: 0 });
  };
  const changeSearch = (value: string) => {
    setSearch(value);
    setQuery({ q: value.trim() });
  };

  const isOwn = (company: FavoriteCompany) => (company.addedBy?.memberId ?? null) === myMemberId;
  // The caller's own list needs no `addedBy`; a teammate's list names it
  const remove = (company: FavoriteCompany) => {
    const memberId = company.addedBy?.memberId ?? null;
    removeFavorite({ id: company.id, memberId, addedBy: isOwn(company) ? undefined : (memberId ?? "business") });
  };
  // The Board with nothing but its "Saved companies" filter on
  const openBoard = () => {
    saveFilter(isCustomer ? "truck" : "cargo", { ...defaultFilterValues(), favoriteCompanies: true });
    router.push("/board");
  };

  const count = (value?: CompanyType) => (value ? companies.filter((company) => company.companyType === value).length : companies.length);
  const typeLabel = (value: CompanyType) => t(`auth.companyTypes.${value}.title`);
  const chips: FilterChipItem<CompanyType>[] = [
    { label: t("web.shipmentsPage.allStatuses"), count: count() },
    ...COMPANY_TYPES.map((value) => ({ value, label: typeLabel(value), tone: COMPANY_TYPE_MARKS[value].tone, count: count(value) })),
  ];
  const sortLabel = t(`web.favoriteCompanies.sort.${sort}`);
  const sortMenu = (isCompact: boolean) => (
    <Menu
      align="end"
      label={t("load.sortBy")}
      trigger={(p) => (
        <Button {...p} variant={isCompact ? "ghost" : "surface"} size="sm" isIconOnly={isCompact} aria-label={`${t("load.sortBy")}: ${sortLabel}`}>
          <ArrowDownWideNarrow size={16} aria-hidden />
          {!isCompact && sortLabel}
        </Button>
      )}
      items={FAVORITE_COMPANY_SORTS.map((value) => ({
        key: value,
        label: t(`web.favoriteCompanies.sort.${value}`),
        end: value === sort ? <Check size={16} aria-hidden /> : undefined,
        onSelect: () => setQuery({ sort: value === "saved" ? undefined : value }),
      }))}
    />
  );
  const findButton = (className?: string) => (
    <ButtonLink href="/search-company" className={className}>
      <Search size={18} aria-hidden />
      {t("web.favoriteCompanies.find")}
    </ButtonLink>
  );

  const renderList = () => {
    if (isPending) {
      return (
        <div className={favoriteCompanyGrid} aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <FavoriteCompanyCardSkeleton key={i} />
          ))}
        </div>
      );
    }
    if (isError && !companies.length)
      return <ErrorState title={t("company.favoritesLoadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    if (!companies.length && !hasNextPage) {
      return (
        <FavoriteCompaniesEmpty
          action={findButton()}
          steps={[
            { icon: Search, tone: "blue", title: t("web.favoriteCompanies.stepFind"), text: t("web.favoriteCompanies.stepFindDesc") },
            { icon: Heart, tone: "pink", title: t("web.favoriteCompanies.stepSave"), text: t("web.favoriteCompanies.stepSaveDesc") },
            { icon: LayoutList, tone: "green", title: t("web.favoriteCompanies.stepBoard"), text: t("web.favoriteCompanies.stepBoardDesc") },
          ]}
        />
      );
    }
    return (
      <section className="flex flex-col gap-3.5">
        <div className="flex min-h-10 items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-lg font-semibold text-foreground" aria-live="polite">
            {type ? (
              typeLabel(type)
            ) : (
              <>
                <span className="sm:hidden">{t("web.shipmentsPage.allStatuses")}</span>
                <span className="max-sm:hidden">{t("web.favoriteCompanies.all")}</span>
              </>
            )}{" "}
            <span className="font-normal text-muted tabular-nums">{shown.length}</span>
          </h2>
          {sortMenu(false)}
        </div>
        {shown.length > 0 ? (
          <div className={favoriteCompanyGrid}>
            {shown.map((company) => (
              <FavoriteCompanyCard key={markKey(company)} company={company} addedBy={isOwn(company) ? undefined : company.addedBy?.fullName} onRemove={() => remove(company)} />
            ))}
            <FindCompanyCard />
          </div>
        ) : (
          !hasNextPage && (
            <EmptyState
              icon={<IconBadge icon={Search} tone="blue" size="xl" />}
              title={t("company.searchEmptyTitle")}
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setQuery({ q: undefined, type: undefined });
                  }}
                >
                  {t("web.shipmentsPage.showAll")}
                </Button>
              }
            />
          )
        )}
        <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={false} />
      </section>
    );
  };

  return (
    <PageContainer>
      <PageHeader title={t("tabs.favoriteCompanies")} description={t("web.favoriteCompanies.description")} actions={companies.length > 0 && findButton("max-sm:hidden")} />
      {/* Phones: under the title, the whole width */}
      {companies.length > 0 && findButton("-mt-4 sm:hidden")}

      <div ref={filterRef} className={companies.length ? undefined : "hidden"}>
        <Surface variant="tint" className="flex flex-col gap-3.5">
          <div role="group" aria-label={t("web.favoriteCompanies.types")} className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
            <IconTile {...ALL_COMPANIES_MARK} label={t("web.shipmentsPage.allStatuses")} count={count()} isSelected={!type} onClick={() => setType()} />
            {COMPANY_TYPES.map((value) => (
              <IconTile key={value} {...COMPANY_TYPE_MARKS[value]} label={typeLabel(value)} count={count(value)} isSelected={type === value} onClick={() => setType(value)} />
            ))}
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="min-w-0 md:flex-1">
              <SearchField
                variant="primary"
                value={search}
                onValueChange={changeSearch}
                maxLength={100}
                autoComplete="off"
                placeholder={t("web.favoriteCompanies.searchPlaceholder")}
                aria-label={t("web.favoriteCompanies.searchLabel")}
              />
            </div>
            <Button variant="surface" onClick={openBoard}>
              <LayoutList size={18} aria-hidden />
              <span className="text-sm font-semibold text-accent-strong">{t(isCustomer ? "web.favoriteCompanies.theirTrucks" : "web.favoriteCompanies.theirLoads")}</span>
              <ArrowRight size={16} className="text-accent-strong" aria-hidden />
            </Button>
          </div>
        </Surface>
      </div>

      <div>
        <RevealToolbar isShown={!isFilterVisible && companies.length > 0} label={t("common.filters")}>
          <div className="flex items-center gap-2">
            <FilterChips label={t("web.favoriteCompanies.types")} items={chips} value={type} onChange={setType} isSingleLine />
            {sortMenu(true)}
          </div>
        </RevealToolbar>
        {renderList()}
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
