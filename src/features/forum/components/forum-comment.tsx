"use client";

import { useTranslation } from "react-i18next";
import { Avatar, Chip, Skeleton, toneFromText } from "@/components/ui";
import { ForumAge, ForumAuthorName } from "./forum-author";

// Mobile: forum-comment-row.tsx. A card like a post's, one size down: the company in
// its own colour, the age under the name, then the text. `isAuthor`: the company that
// wrote the post is answering
export function ForumCommentItem({ comment, isAuthor = false }: { comment: ForumComment; isAuthor?: boolean }) {
  const { t } = useTranslation();
  const { author } = comment;
  return (
    <li className="flex flex-col gap-2.5 rounded-3xl border border-border/60 bg-surface p-4 shadow-surface">
      <div className="flex items-center gap-3">
        <Avatar name={author.companyName} size="sm" color="default" tone={author.companyId ? toneFromText(author.companyName) : undefined} />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-2">
            <ForumAuthorName author={author} />
            {isAuthor && (
              <Chip size="sm" variant="soft" color="accent">
                {t("forum.author")}
              </Chip>
            )}
          </div>
          <ForumAge iso={comment.createdAt} className="min-h-4" />
        </div>
      </div>
      <p className="max-w-(--reading-max-width) text-base break-words whitespace-pre-line text-foreground">{comment.body}</p>
    </li>
  );
}

export function ForumCommentSkeleton() {
  return (
    <li className="flex flex-col gap-3 rounded-3xl border border-border/60 bg-surface p-4 shadow-surface" aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <Skeleton className="h-3.5 w-2/3" />
    </li>
  );
}
