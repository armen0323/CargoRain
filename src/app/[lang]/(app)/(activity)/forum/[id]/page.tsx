"use client";

import { MessageCircle } from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ButtonLink, EmptyState, ErrorState, IconBadge, InfiniteLoader, NotFoundState } from "@/components/ui";
import { ForumHotDiscussions, ForumLocked, ForumRules } from "@/features/forum/components/forum-aside";
import { CommentComposer } from "@/features/forum/components/comment-composer";
import { ForumCommentItem, ForumCommentSkeleton } from "@/features/forum/components/forum-comment";
import { ForumPostCard, ForumPostCardSkeleton } from "@/features/forum/components/forum-post-card";
import { splitForumBody } from "@/features/forum/consts";
import { useForumComments, useForumPost, useForumPosts } from "@/features/forum/hooks/useForum";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage, isNotFoundError } from "@/helpers/utils/api-error";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";
import { cn } from "@/helpers/utils/cn";

// Mobile: app/(activity)/forum/[id].tsx. The post on the same tint as the forum's top
// block, its title the page's h1; then its comments as cards, oldest first like a
// thread, and a box under them to add one (it stays in view at the bottom of the
// screen while a long thread scrolls). Beside them: other hot discussions and the rules
export default function ForumPostPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const id = String(useParams<{ id: string }>().id ?? "");
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));

  const postQuery = useForumPost(id, isApproved);
  const post = postQuery.data;
  // Comments wait for the post: a 404 / 403 there says it all
  const commentsQuery = useForumComments(id, isApproved && !postQuery.isError);
  const comments = useMemo(() => {
    const seen = new Set<string>();
    return (commentsQuery.data?.pages.flatMap((page) => page.data) ?? []).filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  }, [commentsQuery.data]);
  // What this company can see (blocked companies' comments are left out)
  const visibleCount = commentsQuery.data?.pages[0]?.pagination.total ?? post?.commentsCount ?? 0;

  // The forum's Top list (the same cache), without this post
  const { data: topPosts } = useForumPosts(null, "top", FEATURES.forumExtras && isApproved && !postQuery.isError);
  const otherPosts = useMemo(() => (topPosts?.pages[0]?.data ?? []).filter((item) => item.id !== id), [topPosts, id]);

  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const reply = () => fieldRef.current?.focus();

  const back = { href: "/forum", label: t("forum.backToForum") };
  const title = post ? splitForumBody(post.body).title : t("forum.post");
  const isLocked = !isApproved || postQuery.error?.status === 403;

  const content = () => {
    if (isLocked) return <ForumLocked message={isApproved && postQuery.error ? getApiErrorMessage(postQuery.error, t) : undefined} />;
    // Gone (deleted, hidden by the team, blocked either way) or a broken id.
    // Checked before the post: a refetch can find a cached post deleted since
    if (isNotFoundError(postQuery.error))
      return (
        <NotFoundState
          title={t("forum.notAvailableTitle")}
          description={t("forum.notAvailableDesc")}
          action={
            <ButtonLink href="/forum" variant="primary">
              {t("forum.backToForum")}
            </ButtonLink>
          }
        />
      );
    if (!post && postQuery.isError)
      return (
        <ErrorState
          title={t("forum.postLoadFailed")}
          description={getApiErrorMessage(postQuery.error, t)}
          onRetry={() => postQuery.refetch()}
          isRetrying={postQuery.isRefetching}
        />
      );

    return (
      <div className={cn("grid items-start gap-6", FEATURES.forumExtras && "xl:grid-cols-[minmax(0,1fr)_20rem]")}>
        <div className="flex min-w-0 flex-col gap-6">
          {post ? <ForumPostCard post={post} variant="detail" onReply={reply} onDeleted={() => router.replace("/forum")} /> : <ForumPostCardSkeleton variant="detail" />}

          <section id="comments" aria-labelledby="forum-comments-title" className="flex scroll-mt-20 flex-col gap-3">
            <h2 id="forum-comments-title" className="text-lg font-semibold text-foreground">
              {t("forum.comments")}
              {commentsQuery.isSuccess && <span className="font-normal text-muted tabular-nums"> {visibleCount}</span>}
            </h2>
            {commentsQuery.isError && !comments.length ? (
              <ErrorState
                title={t("forum.commentsLoadFailed")}
                description={getApiErrorMessage(commentsQuery.error, t)}
                onRetry={() => commentsQuery.refetch()}
                isRetrying={commentsQuery.isRefetching}
              />
            ) : commentsQuery.isSuccess && !comments.length ? (
              <EmptyState icon={<IconBadge icon={MessageCircle} tone="blue" size="xl" />} title={t("forum.noCommentsTitle")} description={t("forum.noCommentsDesc")} />
            ) : (
              <ul className="flex flex-col gap-3" aria-busy={commentsQuery.isPending}>
                {commentsQuery.isPending || !post
                  ? Array.from({ length: 2 }, (_, i) => <ForumCommentSkeleton key={i} />)
                  : comments.map((comment) => (
                      <ForumCommentItem key={comment.id} comment={comment} isAuthor={!!comment.author.companyId && comment.author.companyId === post.author.companyId} />
                    ))}
              </ul>
            )}
            <InfiniteLoader hasNextPage={commentsQuery.hasNextPage} isFetchingNextPage={commentsQuery.isFetchingNextPage} fetchNextPage={commentsQuery.fetchNextPage} />
            {post && (
              <div className="sticky bottom-[calc(var(--mobile-tabbar-height)+0.75rem)] z-(--z-sticky) lg:bottom-4">
                <CommentComposer postId={post.id} fieldRef={fieldRef} />
              </div>
            )}
          </section>
        </div>

        {FEATURES.forumExtras && (
          <aside className="sticky top-8 hidden flex-col gap-3.5 xl:flex">
            <ForumHotDiscussions posts={otherPosts} />
            <ForumRules />
          </aside>
        )}
      </div>
    );
  };

  return (
    <PageContainer>
      <PageHeader title={title} back={back} isTitleInContent={!!post && !isLocked && !isNotFoundError(postQuery.error)} />
      {content()}
    </PageContainer>
  );
}
