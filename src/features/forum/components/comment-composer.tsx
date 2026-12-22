"use client";

import { Send } from "lucide-react";
import { useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Button, Card, FieldError, TextArea, toneFromText, useToast } from "@/components/ui";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { useAuthStore } from "@/store/auth.store";
import { FORUM_COMMENT_MAX, forumTextLength } from "../consts";
import { useCreateForumComment } from "../hooks/useForum";

// Mobile: the bar under a post. Grows with the text; Ctrl/⌘ + Enter sends.
// The company's own avatar says who the comment is from.
// Never disabled while typing: an empty send shows why and keeps the focus here
export function CommentComposer({ postId, fieldRef: ref, onSent }: { postId: string; fieldRef: RefObject<HTMLTextAreaElement | null>; onSent?: () => void }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const companyName = useAuthStore((s) => s.user?.companyName);
  const { mutate: addComment, isPending } = useCreateForumComment(postId);
  const length = forumTextLength(body);
  const showCount = length > FORUM_COMMENT_MAX * 0.8;

  const send = () => {
    if (isPending) return;
    const problem = length === 0 ? t("forum.commentRequired") : length > FORUM_COMMENT_MAX ? t("forum.commentMax") : null;
    setError(problem);
    if (problem) return ref.current?.focus();
    addComment(body.trim(), {
      onSuccess: () => {
        setBody("");
        onSent?.();
      },
      onError: (error) => toast.show({ variant: "danger", label: t("forum.commentFailed"), description: getApiErrorMessage(error, t) }),
    });
  };

  return (
    <Card padding="sm" className="flex flex-col gap-2 shadow-popover">
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        {companyName && (
          <span className="flex h-12 items-center pl-1 max-sm:hidden">
            <Avatar name={companyName} size="sm" color="default" tone={toneFromText(companyName)} />
          </span>
        )}
        <TextArea
          ref={ref}
          variant="secondary"
          rows={1}
          value={body}
          maxLength={FORUM_COMMENT_MAX}
          aria-label={t("forum.commentLabel")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${postId}-comment-error` : undefined}
          placeholder={t("forum.commentPlaceholder")}
          disabled={isPending}
          onChange={(event) => {
            setBody(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              send();
            }
          }}
          className="max-h-48 min-h-12 resize-none field-sizing-content"
        />
        <Button type="submit" variant="primary" isLoading={isPending} aria-label={t("forum.send")} className="max-sm:aspect-square max-sm:px-0">
          <Send size={18} aria-hidden />
          <span className="max-sm:hidden">{t("forum.send")}</span>
        </Button>
      </form>
      <div className={cn("flex items-center justify-between gap-3 px-1.5", !error && !showCount && "max-sm:hidden")}>
        {error ? (
          <FieldError id={`${postId}-comment-error`} className="px-0">
            {error}
          </FieldError>
        ) : (
          <p className="text-xs text-muted">{t("forum.sendHint")}</p>
        )}
        {showCount && <p className="text-xs text-muted tabular-nums">{`${length}/${FORUM_COMMENT_MAX}`}</p>}
      </div>
    </Card>
  );
}
