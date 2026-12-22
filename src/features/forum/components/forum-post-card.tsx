"use client";

import { ArrowRight, Eye, Flag, MessageCircle, MessageSquarePlus, MoreHorizontal, Pin, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Button, ButtonLink, Chip, ConfirmDialog, Menu, Skeleton, TonePill, toneFromText, useToast, VoteControl, type MenuItem } from "@/components/ui";
import { useNow } from "@/helpers/hooks/useNow";
import { formatAge } from "@/helpers/utils/cargo-format";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { FORUM_CATEGORY_ICONS, FORUM_CATEGORY_TONES, forumTextLength, splitForumBody, toForumCategory } from "../consts";
import { useDeleteForumPost, useReportForumPost, useVoteForumPost } from "../hooks/useForum";
import { ForumAge, ForumAuthorName } from "./forum-author";

interface ForumPostCardProps {
  post: ForumPost;
  // list: the title links to the post and the text is clamped; detail: the whole
  // post on the accent's tint, its title the page's h1
  variant?: "list" | "detail";
  // Posted since the company last opened the forum: a "New" mark and an accent border
  isNew?: boolean;
  // detail: "Reply" moves to the comment field
  onReply?: () => void;
  // Called once the post is deleted (or found already gone)
  onDeleted?: () => void;
}

// The topic as a tinted pill with its icon
export function ForumTopicPill({ category }: { category: ForumCategory }) {
  const { t } = useTranslation();
  const topic = toForumCategory(category);
  return (
    <TonePill tone={FORUM_CATEGORY_TONES[topic]} icon={FORUM_CATEGORY_ICONS[topic]}>
      {t(`forum.categoriesShort.${topic}`)}
    </TonePill>
  );
}

// The latest reply's company and age (list only). Nothing without replies: the
// "Reply first" action on the left already says so
function ForumLastActivity({ post }: { post: ForumPost }) {
  const { t } = useTranslation();
  const now = useNow();
  if (!post.lastComment) return null;
  const { author, createdAt } = post.lastComment;
  return (
    <span className="ml-auto inline-flex min-w-0 items-center gap-2 max-sm:hidden">
      <span aria-hidden className="flex">
        <Avatar name={author.companyName} size="2xs" color="default" tone={author.companyId ? toneFromText(author.companyName) : undefined} />
      </span>
      <span className="truncate">
        {t("forum.lastReply", { name: author.companyName })}
        {now && ` · ${t("forum.ago", { age: formatAge(createdAt, t, now) })}`}
      </span>
    </span>
  );
}

// A list preview longer than this gets a "Continue reading" cue (detail never clamps)
const LONG_PREVIEW = 220;

// Mobile: features/forum/components/forum-post-card.tsx. The company, age and
// topic; the first line as a title and two lines of text under it; then one
// score (↑ n ↓), replies, views and the latest reply, and a menu to report it
// (or delete our own)
export function ForumPostCard({ post, variant = "list", isNew = false, onReply, onDeleted }: ForumPostCardProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const isList = variant === "list";
  const { title, text } = splitForumBody(post.body);
  const href = `/forum/${encodeURIComponent(post.id)}`;
  // Our own company's post can't be reported (the API answers 403)
  const myCompanyId = useAuthStore((s) => s.user?.id ?? null);
  const isMine = !!myCompanyId && myCompanyId === post.author.companyId;

  const { mutate: vote } = useVoteForumPost();
  const report = useReportForumPost();
  const deletePost = useDeleteForumPost();
  const [confirm, setConfirm] = useState<"report" | "delete" | null>(null);

  const onVote = (value: "up" | "down") =>
    vote({ post, vote: value }, { onError: (error) => toast.show({ variant: "danger", label: t("forum.voteFailed"), description: getApiErrorMessage(error, t) }) });

  const menuItems: MenuItem[] = [];
  if (post.canDelete)
    menuItems.push({ key: "delete", label: t("forum.delete"), icon: <Trash2 size={16} aria-hidden />, isDestructive: true, onSelect: () => setConfirm("delete") });
  else if (!isMine)
    menuItems.push({
      key: "report",
      label: post.reportedByMe ? t("forum.reportedLabel") : t("forum.report"),
      icon: <Flag size={16} aria-hidden />,
      disabled: post.reportedByMe,
      isDestructive: !post.reportedByMe,
      onSelect: () => setConfirm("report"),
    });

  const isLong = isList && forumTextLength(text) > LONG_PREVIEW;
  const noReplies = post.commentsCount === 0;
  const repliesLabel = noReplies ? (
    <>
      <MessageSquarePlus size={16} aria-hidden />
      <span className="sm:hidden">{t("forum.replyShort")}</span>
      <span className="max-sm:hidden">{t("forum.replyFirst")}</span>
    </>
  ) : (
    <>
      <MessageCircle size={16} className="text-muted" aria-hidden />
      <span className="tabular-nums">{t("forum.repliesCount", { count: post.commentsCount })}</span>
    </>
  );

  return (
    <article
      className={cn(
        "group/post relative flex flex-col rounded-3xl p-4 sm:p-5",
        isList ? "gap-3.5 border bg-surface shadow-surface" : "gap-4 bg-accent-soft",
        isList && (isNew || post.isPinned ? "border-accent/40" : "border-border/60"),
        isList && [
          "transition-colors duration-(--duration-fast) hover:bg-surface-hover has-[a[data-post-link]:active]:bg-surface-secondary",
          // The whole card is the link's target; its focus ring is drawn on the card
          "has-[a[data-post-link]:focus-visible]:ring-2 has-[a[data-post-link]:focus-visible]:ring-focus",
        ],
      )}
    >
      {/* Who, when and "New" on the left; the topic and the menu on the right */}
      <header className="flex min-w-0 items-center gap-3">
        {/* White under the translucent tones, so they stay clean on the detail's tint */}
        <span className="flex shrink-0 rounded-full bg-surface">
          <Avatar name={post.author.companyName} size="post" color="default" tone={post.author.companyId ? toneFromText(post.author.companyName) : undefined} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-2">
            <ForumAuthorName author={post.author} showBadge={!isList} />
            {isNew && (
              <Chip size="sm" variant="primary" color="accent">
                {t("forum.new")}
              </Chip>
            )}
            {post.isPinned && (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent-strong">
                <Pin size={12} className="rotate-45" aria-hidden />
                {t("forum.pinned")}
              </span>
            )}
          </div>
          <ForumAge iso={post.createdAt} className="min-h-4" />
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <span className="flex rounded-3xl bg-surface max-sm:hidden">
            <ForumTopicPill category={post.category} />
          </span>
          {menuItems.length > 0 && (
            <Menu
              align="end"
              label={t("forum.moreActions")}
              items={menuItems}
              trigger={(props) => (
                <Button {...props} variant="ghost" size="sm" isIconOnly aria-label={t("forum.moreActions")} className="-mr-2 text-muted hover:text-foreground">
                  <MoreHorizontal size={18} aria-hidden />
                </Button>
              )}
            />
          )}
        </div>
      </header>

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="mb-1 flex w-fit rounded-3xl bg-surface sm:hidden">
          <ForumTopicPill category={post.category} />
        </span>
        {isList ? (
          <h3 className="text-lg leading-snug font-semibold text-pretty break-words text-foreground transition-colors duration-(--duration-fast) group-hover/post:text-accent-strong">
            <Link href={href} data-post-link className="outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']">
              {title}
            </Link>
          </h3>
        ) : (
          <h1 className="text-2xl font-semibold text-pretty break-words text-foreground">{title}</h1>
        )}
        {text && (
          <p
            className={cn(
              "break-words whitespace-pre-line",
              isList
                ? "line-clamp-2 max-w-(--reading-max-width) text-sm leading-relaxed text-pretty text-muted"
                : "max-w-(--reading-max-width) text-base leading-relaxed text-foreground",
            )}
          >
            {text}
          </p>
        )}
        {isLong && (
          <span aria-hidden className="inline-flex items-center gap-1 text-sm font-medium text-accent-strong">
            {t("forum.continueReading")}
            <ArrowRight size={14} className="transition-transform duration-(--duration-fast) group-hover/post:translate-x-0.5" />
          </span>
        )}
      </div>

      {/* One score, then replies and views; the latest reply on the right */}
      <footer className={cn("relative z-10 flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted", isList && "pointer-events-none *:pointer-events-auto")}>
        <VoteControl
          score={post.likes - post.dislikes}
          vote={post.myVote}
          onVote={onVote}
          upLabel={t("forum.upvote")}
          downLabel={t("forum.downvote")}
          scoreLabel={t("forum.score")}
        />
        {isList ? (
          <ButtonLink href={`${href}#comments`} size="sm" variant={noReplies ? "accent-soft" : "quiet"}>
            {repliesLabel}
          </ButtonLink>
        ) : (
          <Button size="sm" variant="surface" onClick={onReply}>
            {repliesLabel}
          </Button>
        )}
        {post.viewsCount != null && (
          <span className="inline-flex items-center gap-1.5 px-2 tabular-nums" aria-label={t("forum.viewsCount", { count: post.viewsCount })}>
            <Eye size={16} aria-hidden />
            <span aria-hidden>{post.viewsCount}</span>
          </span>
        )}
        {post.reportedByMe && (
          <span className="inline-flex items-center gap-1.5 rounded-3xl bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger-soft-foreground">
            <Flag size={12} aria-hidden />
            {t("forum.reportedLabel")}
          </span>
        )}
        {isList && <ForumLastActivity post={post} />}
      </footer>

      <ConfirmDialog
        isOpen={confirm === "report"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t("forum.reportTitle")}
        description={t("forum.reportDesc")}
        confirmLabel={t("forum.report")}
        isDestructive
        isPending={report.isPending}
        onConfirm={() =>
          report.mutate(post.id, {
            onSuccess: () => toast.show({ variant: "success", label: t("forum.reported") }),
            onError: (error) => toast.show({ variant: "danger", label: t("forum.reportFailed"), description: getApiErrorMessage(error, t) }),
            onSettled: () => setConfirm(null),
          })
        }
      />
      <ConfirmDialog
        isOpen={confirm === "delete"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t("forum.deleteTitle")}
        description={t("forum.deleteDesc")}
        confirmLabel={t("forum.delete")}
        isDestructive
        isPending={deletePost.isPending}
        onConfirm={() =>
          deletePost.mutate(post.id, {
            onSuccess: (message) => {
              // No message: it was already gone (404), nothing to announce
              if (message) toast.show({ variant: "success", label: message });
              onDeleted?.();
            },
            onError: (error) => toast.show({ variant: "danger", label: t("forum.deleteFailed"), description: getApiErrorMessage(error, t) }),
            onSettled: () => setConfirm(null),
          })
        }
      />
    </article>
  );
}

export function ForumPostCardSkeleton({ variant = "list" }: { variant?: "list" | "detail" }) {
  return (
    <div className={cn("flex flex-col gap-3.5 rounded-3xl p-4 sm:p-5", variant === "list" ? "border border-border/60 bg-surface shadow-surface" : "bg-accent-soft")} aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="ml-auto h-7 w-28 rounded-3xl max-sm:hidden" />
      </div>
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-3.5 w-full max-w-(--reading-max-width)" />
      <div className="flex gap-2">
        <Skeleton className="h-10 w-25 rounded-3xl" />
        <Skeleton className="h-10 w-36 rounded-3xl" />
      </div>
    </div>
  );
}
