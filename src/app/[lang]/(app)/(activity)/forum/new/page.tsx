"use client";

import { Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Avatar, Button, Card, Surface, TextArea, TextField, toneFromText, useToast } from "@/components/ui";
import { ForumLocked, ForumPostPreview, ForumRules } from "@/features/forum/components/forum-aside";
import { ForumTopicTiles } from "@/features/forum/components/forum-topics";
import { FORUM_POST_MAX, FORUM_POST_MIN, forumTextLength, isForumCategory } from "@/features/forum/consts";
import { useCreateForumPost } from "@/features/forum/hooks/useForum";
import { isAccountApproved } from "@/helpers/utils/account-status";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { useAuthStore } from "@/store/auth.store";
import { useRouter } from "@/i18next/navigation";
import { FEATURES } from "@/consts/features";
import { cn } from "@/helpers/utils/cn";

// Mobile: app/(activity)/forum/new.tsx. Pick a topic on the same tiles as the forum,
// write the text (its first line reads as the title) and see it beside, as it will
// show, over the rules. Opened from a topic, it
// starts in that topic (?topic=routes). Published, it opens on its own page
export default function NewForumPostPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const topicParam = useSearchParams().get("topic");
  const isApproved = useAuthStore((s) => isAccountApproved(s.user));
  const companyName = useAuthStore((s) => s.user?.companyName);
  const [category, setCategory] = useState<ForumCategory>(isForumCategory(topicParam) ? topicParam : "general");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const { mutate: createPost, isPending } = useCreateForumPost();
  const length = forumTextLength(body);

  const validate = (value: number) => (value < FORUM_POST_MIN ? t("forum.postMin") : value > FORUM_POST_MAX ? t("forum.postMax") : null);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const problem = validate(length);
    setError(problem);
    if (problem) return bodyRef.current?.focus();
    createPost(
      { category, body: body.trim() },
      {
        onSuccess: (post) => {
          toast.show({ variant: "success", label: t("forum.posted") });
          router.replace(`/forum/${encodeURIComponent(post.id)}`);
        },
        // 429: the daily limit, in the server's own words
        onError: (error) => toast.show({ variant: "danger", label: t("forum.postFailed"), description: getApiErrorMessage(error, t) }),
      },
    );
  };

  return (
    <PageContainer>
      <PageHeader title={t("forum.newPost")} back={{ href: "/forum", label: t("forum.backToForum") }} />
      {!isApproved ? (
        <ForumLocked />
      ) : (
        <>
          <Surface variant="tint" className="flex flex-col gap-3.5">
            <h2 className="text-lg font-semibold text-foreground">{t("forum.topic")}</h2>
            <ForumTopicTiles hasAll={false} value={category} onChange={(topic) => topic && setCategory(topic)} />
            {/* What belongs in the chosen topic */}
            <p aria-live="polite" className="text-sm text-muted">
              <span className="font-semibold text-foreground">{t(`forum.categories.${category}`)}</span>
              {" · "}
              {t(`forum.categoryHints.${category}`)}
            </p>
          </Surface>

          <div className={cn("grid items-start gap-6", FEATURES.forumExtras && "xl:grid-cols-[minmax(0,1fr)_20rem]")}>
            <form noValidate onSubmit={onSubmit}>
              <Card padding="lg" className="flex flex-col gap-5">
                {FEATURES.forumExtras && companyName && (
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="flex">
                      <Avatar name={companyName} size="post" tone={toneFromText(companyName)} />
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="text-xs font-medium text-muted">{t("forum.postingAs")}</span>
                      <span className="truncate text-base font-semibold text-foreground">{companyName}</span>
                    </div>
                  </div>
                )}
                <TextField
                  label={t("forum.postLabel")}
                  isRequired
                  error={error}
                  description={
                    <span className="flex items-start justify-between gap-3">
                      <span>{t("forum.postHint")}</span>
                      <span className="shrink-0 tabular-nums">{`${length}/${FORUM_POST_MAX}`}</span>
                    </span>
                  }
                >
                  {(control) => (
                    <TextArea
                      {...control}
                      ref={bodyRef}
                      variant="secondary"
                      rows={9}
                      value={body}
                      maxLength={FORUM_POST_MAX}
                      placeholder={t("forum.postPlaceholder")}
                      disabled={isPending}
                      onChange={(event) => {
                        setBody(event.target.value);
                        if (error) setError(validate(forumTextLength(event.target.value)));
                      }}
                      className="resize-y"
                    />
                  )}
                </TextField>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" isLoading={isPending} className="max-sm:w-full">
                    <Send size={18} aria-hidden />
                    {t("forum.publish")}
                  </Button>
                </div>
              </Card>
            </form>

            {FEATURES.forumExtras && (
              <>
                {" "}
                {/* Below xl only the preview stays, under the form */}
                <aside className="flex flex-col gap-3.5 xl:sticky xl:top-8">
                  <ForumPostPreview category={category} body={body} />
                  <div className="hidden flex-col gap-3.5 xl:flex">
                    <ForumRules />
                  </div>
                </aside>
              </>
            )}
          </div>
        </>
      )}
    </PageContainer>
  );
}
