"use client";

import { Clock, Flag, MessageCircle, Pin, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Button, ButtonLink, Chip, ConfirmDialog, Skeleton, ToggleButton, TonePill, toneFromText, useToast } from "@/components/ui";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { FORUM_CATEGORY_ICONS, FORUM_CATEGORY_TONES, splitForumBody, toForumCategory } from "../consts";
import { useDeleteForumPost, useReportForumPost, useVoteForumPost } from "../hooks/useForum";
import { ForumAge, ForumAuthorName } from "./forum-author";
import Link from "@/i18next/navigation";

interface ForumPostCardProps {
  post: ForumPost;
  // list: the title links to the post and the text is clamped; detail: the whole
  // post on the accent's tint, its title the page's h1
  variant?: "list" | "detail";
  // Posted since the company last opened the forum: a "New" mark and an accent border
  isNew?: boolean;
  // detail: the comments button moves to the comment field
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

// Mobile: features/forum/components/forum-post-card.tsx. The topic and age on top, the text, then the
// company and, on the right, an icon with a count for comments, likes and dislikes, and a flag to report
// the post or a bin to delete our own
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

  const comments = (
    <>
      <MessageCircle size={16} aria-hidden />
      <span aria-hidden>{post.commentsCount}</span>
    </>
  );
  const commentsProps = {
    size: "xs",
    variant: "ghost",
    className: "gap-1.5 px-3 text-sm font-medium text-muted tabular-nums hover:text-foreground",
    "aria-label": `${t("forum.comments")}, ${post.commentsCount}`,
  } as const;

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
      {/* White under the translucent tones, so they stay clean on the detail's tint */}
      <header className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="flex rounded-3xl bg-surface">
            <ForumTopicPill category={post.category} />
          </span>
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
        <span className="inline-flex shrink-0 items-center gap-1 text-muted">
          <Clock size={14} aria-hidden />
          <ForumAge iso={post.createdAt} className="text-sm font-normal" />
        </span>
      </header>

      <div className="flex min-w-0 flex-col gap-1.5">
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
      </div>

      <footer className={cn("relative z-10 flex min-w-0 items-center justify-between gap-3", isList && "pointer-events-none")}>
        <div className="flex min-w-0 items-center gap-2 *:pointer-events-auto">
          <span aria-hidden className="flex shrink-0 rounded-full bg-surface max-sm:hidden">
            <Avatar name={post.author.companyName} size="xs" color="default" tone={post.author.companyId ? toneFromText(post.author.companyName) : undefined} />
          </span>
          <ForumAuthorName author={post.author} />
        </div>
        <div className="-mr-3 ml-auto flex shrink-0 items-center *:pointer-events-auto max-sm:-mr-2 max-sm:*:px-2">
          {isList ? (
            <ButtonLink href={`${href}#comments`} {...commentsProps}>
              {comments}
            </ButtonLink>
          ) : (
            <Button onClick={onReply} {...commentsProps}>
              {comments}
            </Button>
          )}
          <ToggleButton isPressed={post.myVote === "up"} label={t("forum.like")} icon={<ThumbsUp size={16} aria-hidden />} count={post.likes} onClick={() => onVote("up")} />
          <ToggleButton
            isPressed={post.myVote === "down"}
            tone="danger"
            label={t("forum.dislike")}
            icon={<ThumbsDown size={16} aria-hidden />}
            count={post.dislikes}
            onClick={() => onVote("down")}
          />
          {post.canDelete ? (
            <ToggleButton isPressed={false} label={t("forum.delete")} title={t("forum.delete")} icon={<Trash2 size={16} aria-hidden />} onClick={() => setConfirm("delete")} />
          ) : (
            !isMine && (
              <ToggleButton
                isPressed={!!post.reportedByMe}
                tone="danger"
                label={t(post.reportedByMe ? "forum.reportedLabel" : "forum.report")}
                title={t(post.reportedByMe ? "forum.reportedLabel" : "forum.report")}
                icon={<Flag size={16} aria-hidden />}
                disabled={post.reportedByMe}
                onClick={() => setConfirm("report")}
              />
            )
          )}
        </div>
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
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-7 w-28 rounded-3xl" />
        <Skeleton className="h-3.5 w-20" />
      </div>
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-3.5 w-full max-w-(--reading-max-width)" />
      <div className="flex items-center gap-2">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="ml-auto h-5 w-36" />
      </div>
    </div>
  );
}
