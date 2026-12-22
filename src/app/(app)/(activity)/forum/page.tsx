"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUp, CheckCheck, PenLine, Plus, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader, RevealToolbar } from "@/components/layout/app-shell";
import { Button, ButtonLink, Chip, EmptyState, ErrorState, IconBadge, InfiniteLoader, SearchField, Surface, Tabs, Tooltip } from "@/components/ui";
import { ForumActiveCompanies, ForumHotDiscussions, ForumLocked, ForumSafetyCard } from "@/features/forum/components/forum-aside";
import { ForumPostCard, ForumPostCardSkeleton } from "@/features/forum/components/forum-post-card";
import { ForumTopicMenu, ForumTopicTiles } from "@/features/forum/components/forum-topics";
import { FORUM_ALL_ICON, FORUM_ALL_TONE, FORUM_CATEGORY_ICONS, FORUM_CATEGORY_TONES, isForumCategory } from "@/features/forum/consts";
import { useForumLatest, useForumPosts, useForumStats } from "@/features/forum/hooks/useForum";
import { useDebounce } from "@/helpers/hooks/useDebounce";
import { useIsOnScreen, useIsScrolledFar, useScrollMemory } from "@/helpers/hooks/useListScroll";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { useAuthStore } from "@/store/auth.store";

// New / Top from the server's sort; Unanswered is New with ?unanswered=true
type ForumTab = ForumSort | "unanswered";
const TABS: ForumTab[] = ["new", "top", "unanswered"];
const isForumTab = (value: string | null): value is ForumTab => TABS.includes(value as ForumTab);

// When the company last opened the forum: posts after it are marked New
const LAST_SEEN_KEY = "forum.lastSeenAt";
// Where the feed was scrolled when a post was opened, to come back to it
const SCROLL_KEY = "forum.scrollY";
// Pages loaded on scroll; after them only "Load more" adds more
const AUTO_PAGES = 3;

// Mobile: app/(activity)/forum/index.tsx. A tinted block with the tabs, search and
// topic tiles, then the feed of post cards beside a side column: hot discussions,
// active companies and the safety tip. One page scroll: the block scrolls away and a
// one-line RevealToolbar (tabs, topic, search, New post) takes its place. New posts
// wait behind an "↑ N new posts" pill, the feed loads by itself for three pages and
// then by a button, and Back from a post returns to the same place. Topic, tab and
// search live in the URL (?topic=routes&sort=top&q=lars).
// Only for approved companies with forum access
export default function ForumPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic");
  const category = isForumCategory(topicParam) ? topicParam : null;
  const sortParam = searchParams.get("sort");
  const tab: ForumTab = isForumTab(sortParam) ? sortParam : "new";
  const query = searchParams.get("q")?.trim() ?? "";
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const myCompanyId = useAuthStore((s) => s.user?.id ?? null);

  const { data, error, isPending, isError, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useForumPosts(
    category,
    tab === "top" ? "top" : "new",
    isApproved,
    { q: query, unanswered: tab === "unanswered" },
  );
  const { data: stats } = useForumStats(category, isApproved);
  const { data: latest } = useForumLatest(category, isApproved && tab === "new" && !query);
  // Pages can overlap when posts arrive meanwhile
  const posts = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.data) ?? []).filter((post) => (seen.has(post.id) ? false : (seen.add(post.id), true)));
  }, [data]);
  const isLocked = !isApproved || error?.status === 403;

  // Read the last visit once, then remember this one
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);
  const isVisitSaved = useRef(false);
  useEffect(() => {
    // StrictMode runs effects twice: the second run would read the time just saved
    if (isVisitSaved.current) return;
    isVisitSaved.current = true;
    setLastSeenAt(localStorage.getItem(LAST_SEEN_KEY));
    localStorage.setItem(LAST_SEEN_KEY, new Date().toISOString());
  }, []);
  const isNewPost = (post: ForumPost) => !!lastSeenAt && post.createdAt > lastSeenAt && post.author.companyId !== myCompanyId;

  // New posts on the server that the list on screen doesn't have yet
  const newCount = useMemo(() => {
    if (!latest || !posts.length) return 0;
    const ids = new Set(posts.map((post) => post.id));
    const newest = posts.reduce((max, post) => (!post.isPinned && post.createdAt > max ? post.createdAt : max), "");
    return latest.filter((post) => !post.isPinned && !ids.has(post.id) && post.createdAt > newest).length;
  }, [latest, posts]);
  const showNew = () => {
    refetch();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Is the block with search, topics and tabs still on screen?
  const filterRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const isFilterVisible = useIsOnScreen(filterRef);
  const goToSearch = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    searchRef.current?.querySelector("input")?.focus({ preventScroll: true });
  };

  const isFar = useIsScrolledFar();
  useScrollMemory({ key: SCROLL_KEY, itemPath: "/forum/", exceptPath: "/forum/new", isReady: !isPending && posts.length > 0 });

  const setQuery = (changes: { topic?: ForumCategory | null; sort?: ForumTab; q?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (!value || (key === "sort" && value === "new")) params.delete(key);
      else params.set(key, value);
    }
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    if (!isFilterVisible) window.scrollTo({ top: 0 });
  };
  const setCategory = (topic: ForumCategory | null) => setQuery({ topic });

  // The field answers at once; the URL (and the request) follows after a pause
  const [search, setSearch] = useState(query);
  const pushSearch = useDebounce((value: string) => setQuery({ q: value.trim() }), 350);
  const onSearch = (value: string) => {
    setSearch(value);
    pushSearch(value);
  };

  const newPostHref = category ? `/forum/new?topic=${category}` : "/forum/new";

  const tabs = (fullWidth: boolean) => (
    <Tabs
      size={fullWidth ? "sm" : "md"}
      aria-label={t("forum.sortLabel")}
      items={TABS.map((value) => ({
        value,
        // Narrow: "Unanswered" in its short form, so the three tabs fit one line
        label: value === "unanswered" && fullWidth ? t("forum.sort.unansweredShort") : t(`forum.sort.${value}`),
        ...(value === "unanswered" && stats?.unansweredCount && !fullWidth ? { count: stats.unansweredCount } : {}),
      }))}
      value={tab}
      onValueChange={(value) => setQuery({ sort: value })}
      fullWidth={fullWidth}
    />
  );

  const autoLoad = (data?.pages.length ?? 0) < AUTO_PAGES;
  // The server's count for what is on screen
  const total = data?.pages[0]?.pagination.total;

  const list = () => {
    if (isPending)
      return (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <ForumPostCardSkeleton key={i} />
          ))}
        </div>
      );
    if (isError && !posts.length)
      return <ErrorState className="py-14" title={t("forum.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
    if (!posts.length) {
      const icon = <IconBadge icon={category ? FORUM_CATEGORY_ICONS[category] : FORUM_ALL_ICON} tone={category ? FORUM_CATEGORY_TONES[category] : FORUM_ALL_TONE} size="xl" />;
      if (query) return <EmptyState icon={icon} title={t("forum.searchEmptyTitle", { query })} description={t("forum.searchEmptyDesc")} />;
      if (tab === "unanswered") return <EmptyState icon={icon} title={t("forum.unansweredEmptyTitle")} description={t("forum.unansweredEmptyDesc")} />;
      return (
        <EmptyState
          icon={icon}
          title={category ? t("forum.emptyTopicTitle", { topic: t(`forum.categories.${category}`) }) : t("forum.emptyTitle")}
          description={category ? t("forum.emptyTopicDesc") : t("forum.emptyDesc")}
          action={
            <ButtonLink href={newPostHref} variant="secondary" size="sm">
              <PenLine size={16} aria-hidden />
              {t("forum.writeFirst")}
            </ButtonLink>
          }
        />
      );
    }
    return (
      <>
        <ul className="flex flex-col gap-3">
          {posts.map((post) => (
            <li key={post.id}>
              <ForumPostCard post={post} isNew={isNewPost(post)} />
            </li>
          ))}
        </ul>
        <InfiniteLoader hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} auto={autoLoad} />
        {/* The end of the feed says so, with a way to write */}
        {!hasNextPage && (
          <p className="flex flex-wrap items-center justify-center gap-1.5 px-4 py-3 text-center text-sm text-muted">
            <CheckCheck size={16} className="text-success" aria-hidden />
            {t("forum.endTitle")} ·{" "}
            <Link href={newPostHref} className="-my-1 py-1 font-medium text-accent-strong hover:underline">
              {t("forum.writeNew")}
            </Link>
          </p>
        )}
      </>
    );
  };

  return (
    <PageContainer>
      <PageHeader
        title={t("forum.title")}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-1.5">
            <ShieldCheck size={16} className="text-success" aria-hidden />
            {t("forum.factVerified")}
            {stats && (
              <span className="tabular-nums">
                {" · "}
                {t("forum.membersCount", { count: stats.membersCount })}
                {" · "}
                {t("forum.onlineCount", { count: stats.onlineCount })}
              </span>
            )}
          </span>
        }
        actions={
          !isLocked && (
            <ButtonLink href={newPostHref} variant="primary" className="max-lg:hidden">
              <Plus size={20} aria-hidden />
              {t("forum.newPost")}
            </ButtonLink>
          )
        }
      />

      {/* Always in the tree, so leaving the screen is noticed even when the forum unlocks late */}
      <div ref={filterRef} className="empty:hidden">
        {!isLocked && (
          <Surface variant="tint" className="flex flex-col gap-3.5">
            {/* Phones: search, topics, tabs. Wider: tabs and search on one line */}
            <div className="flex items-center gap-3">
              <div className="shrink-0 max-md:hidden">{tabs(false)}</div>
              <div ref={searchRef} className="min-w-0 flex-1">
                <SearchField variant="primary" value={search} onValueChange={onSearch} placeholder={t("forum.searchPlaceholder")} aria-label={t("forum.searchPlaceholder")} />
              </div>
            </div>
            <ForumTopicTiles value={category} onChange={setCategory} />
            <div className="md:hidden">{tabs(true)}</div>
          </Surface>
        )}
      </div>

      {isLocked ? (
        <ForumLocked message={isApproved && error ? getApiErrorMessage(error, t) : undefined} />
      ) : (
        <>
          <div>
            {/* Once the block above has scrolled away: the same controls on one line */}
            <RevealToolbar isShown={!isFilterVisible} label={t("common.filters")}>
              <div className="flex items-center gap-2">
                {/* The short labels until there is room for all of it (the sidebar leaves 700px at 1024) */}
                <div className="min-w-0 flex-1 md:flex-none @4xl:hidden">{tabs(true)}</div>
                <div className="hidden @4xl:block">{tabs(false)}</div>
                <div className="max-md:hidden">
                  <ForumTopicMenu value={category} onChange={setCategory} />
                </div>
                <div className="ml-auto flex shrink-0 items-center gap-2 max-lg:hidden">
                  <Tooltip content={t("forum.searchPlaceholder")}>
                    <Button variant="tertiary" size="sm" isIconOnly aria-label={t("forum.searchPlaceholder")} onClick={goToSearch}>
                      <Search size={18} aria-hidden />
                    </Button>
                  </Tooltip>
                  <ButtonLink href={newPostHref} variant="primary" size="sm">
                    <Plus size={18} aria-hidden />
                    <span className="@4xl:hidden">{t("forum.write")}</span>
                    <span className="hidden @4xl:inline">{t("forum.newPost")}</span>
                  </ButtonLink>
                </div>
              </div>
            </RevealToolbar>
            {/* New posts wait here instead of pushing the feed down */}
            {newCount > 0 && (
              <div className="sticky top-36 z-(--z-sticky) flex h-0 justify-center lg:top-22">
                <Chip variant="primary" color="accent" size="md" onClick={showNew} className="h-8 shadow-popover">
                  <ArrowUp size={14} aria-hidden />
                  {t("forum.newPostsPill", { count: newCount })}
                </Chip>
              </div>
            )}

            {/* The feed gets the room; the side column stays beside it on desktop */}
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
              <section aria-labelledby="forum-feed-title" className="flex min-w-0 flex-col gap-3">
                <h2 id="forum-feed-title" className="text-lg font-semibold text-foreground">
                  {category ? t(`forum.categories.${category}`) : t("forum.all")}
                  {total != null && <span className="font-normal text-muted tabular-nums"> {total}</span>}
                </h2>
                {list()}
              </section>
              {/* Under the bar that appears on scroll */}
              <aside className="sticky top-24 hidden flex-col gap-3.5 xl:flex">
                <ForumHotDiscussions posts={posts} />
                <ForumActiveCompanies posts={posts} />
                <ForumSafetyCard />
              </aside>
            </div>
          </div>

          {/* Phones and tablets: one round button to write, above the tab bar */}
          <Tooltip content={t("forum.newPost")}>
            <ButtonLink
              href={newPostHref}
              variant="primary"
              size="lg"
              isIconOnly
              aria-label={t("forum.newPost")}
              className="fixed right-4 bottom-[calc(var(--mobile-tabbar-height)+1rem+env(safe-area-inset-bottom))] z-(--z-sidebar) lg:hidden"
            >
              <Plus size={24} aria-hidden />
            </ButtonLink>
          </Tooltip>

          {/* After two screens: back to the top (phones: above the New post button) */}
          {isFar && (
            <Tooltip content={t("forum.backToTop")}>
              <Button
                variant="surface"
                size="sm"
                isIconOnly
                aria-label={t("forum.backToTop")}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="fixed right-6 bottom-[calc(var(--mobile-tabbar-height)+5.5rem+env(safe-area-inset-bottom))] z-(--z-sidebar) lg:right-8 lg:bottom-8"
              >
                <ArrowUp size={18} aria-hidden />
              </Button>
            </Tooltip>
          )}
        </>
      )}
    </PageContainer>
  );
}
