"use client";

import { ArrowRight, Ban, Eye, Flag, Flame, Handshake, Lock, ScrollText, ShieldCheck, Tags, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Avatar, Button, Card, Dialog, ICON_TONES, IconBadge, toneFromText, type IconTone } from "@/components/ui";
import { useAuthStore } from "@/store/auth.store";
import { splitForumBody } from "../consts";
import { ForumTopicPill } from "./forum-post-card";

import { cn } from "@/helpers/utils/cn";

// Each rule with its own coloured mark, like the topics
const RULES = [
  { key: "respect", icon: Handshake, tone: "green" },
  { key: "topic", icon: Tags, tone: "violet" },
  { key: "spam", icon: Ban, tone: "red" },
  { key: "report", icon: Flag, tone: "amber" },
] as const;

// A side card's title with its coloured icon
function SideTitle({ icon, tone, children }: { icon: LucideIcon; tone: IconTone; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-base font-semibold text-foreground">
      <IconBadge icon={icon} tone={tone} />
      {children}
    </h2>
  );
}

// The most discussed posts on screen (replies, then score): up to three, numbered
export function ForumHotDiscussions({ posts }: { posts: ForumPost[] }) {
  const { t } = useTranslation();
  const hot = posts
    .filter((post) => post.commentsCount > 0)
    .slice()
    .sort((a, b) => b.commentsCount - a.commentsCount || b.likes - b.dislikes - (a.likes - a.dislikes))
    .slice(0, 3);
  if (!hot.length) return null;
  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <SideTitle icon={Flame} tone="orange">
        {t("forum.hotTitle")}
      </SideTitle>
      <ol className="flex flex-col gap-4">
        {hot.map((post, i) => (
          <li key={post.id}>
            <Link href={`/forum/${encodeURIComponent(post.id)}`} className="group flex gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus">
              <span
                aria-hidden
                className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold", i === 0 ? ICON_TONES.orange : "bg-background text-muted")}
              >
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="line-clamp-2 text-sm font-semibold break-words text-foreground group-hover:text-accent-strong">{splitForumBody(post.body).title}</span>
                <span className="text-sm text-muted tabular-nums">
                  {t("forum.repliesCount", { count: post.commentsCount })}
                  {post.viewsCount != null && ` · ${t("forum.viewsCount", { count: post.viewsCount })}`}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

// The companies behind the posts loaded now, the busiest first: up to four,
// each with how many of those posts it wrote
export function ForumActiveCompanies({ posts }: { posts: ForumPost[] }) {
  const { t } = useTranslation();
  const companies = new Map<string, { author: ForumAuthor; count: number }>();
  for (const { author } of posts) {
    // A deleted company has no page to open
    if (!author.companyId) continue;
    const entry = companies.get(author.companyId);
    companies.set(author.companyId, { author, count: (entry?.count ?? 0) + 1 });
  }
  const shown = [...companies.values()].sort((a, b) => b.count - a.count).slice(0, 4);
  if (!shown.length) return null;
  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <SideTitle icon={UserRound} tone="blue">
        {t("forum.activeCompanies")}
      </SideTitle>
      <ul className="flex flex-col gap-3">
        {shown.map(({ author, count }) => (
          <li key={author.companyId}>
            <Link
              href={`/company/${encodeURIComponent(author.companyId ?? "")}`}
              className="group flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <span aria-hidden className="flex">
                <Avatar name={author.companyName} size="xs" tone={toneFromText(author.companyName)} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground group-hover:text-accent-strong">{author.companyName}</span>
              <span className="shrink-0 text-sm text-muted tabular-nums">{t("forum.postsCount", { count })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// The safety tip, tinted, with a link that opens the rules (not where they are already shown)
export function ForumSafetyCard({ hasRulesLink = true }: { hasRulesLink?: boolean }) {
  const { t } = useTranslation();
  const [isRulesOpen, setRulesOpen] = useState(false);
  return (
    <Card variant="warning" padding="lg" className="flex flex-col gap-2">
      <h2 className="inline-flex items-center gap-2 text-base font-semibold">
        <ShieldCheck size={18} aria-hidden />
        {t("forum.safetyTitle")}
      </h2>
      <p className="text-sm leading-relaxed text-foreground">{t("forum.safetyShort")}</p>
      {hasRulesLink && (
        <Button variant="inherit" size="xs" className="-ml-3 w-fit" onClick={() => setRulesOpen(true)}>
          {t("forum.rulesTitle")}
          <ArrowRight size={16} aria-hidden />
        </Button>
      )}
      <Dialog isOpen={isRulesOpen} onOpenChange={setRulesOpen} title={t("forum.rulesTitle")}>
        <ForumRulesList />
      </Dialog>
    </Card>
  );
}

function ForumRulesList() {
  const { t } = useTranslation();
  return (
    <ul className="flex flex-col gap-3">
      {RULES.map(({ key, icon, tone }) => (
        <li key={key} className="flex items-start gap-3">
          <IconBadge icon={icon} tone={tone} size="sm" />
          <span className="pt-1 text-sm leading-snug text-foreground">{t(`forum.rules.${key}`)}</span>
        </li>
      ))}
    </ul>
  );
}

// A new post as the forum will show it, while it is being written
export function ForumPostPreview({ category, body }: { category: ForumCategory; body: string }) {
  const { t } = useTranslation();
  const companyName = useAuthStore((s) => s.user?.companyName);
  const { title, text } = splitForumBody(body.trim());
  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <SideTitle icon={Eye} tone="teal">
        {t("forum.preview")}
      </SideTitle>
      <div className="flex flex-col gap-3 rounded-2xl bg-background p-4">
        <div className="flex items-center gap-3">
          {companyName && (
            <>
              <span aria-hidden className="flex">
                <Avatar name={companyName} size="sm" tone={toneFromText(companyName)} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{companyName}</span>
            </>
          )}
        </div>
        <span className="flex">
          <ForumTopicPill category={category} />
        </span>
        {title ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <p className="text-lg leading-snug font-semibold text-pretty break-words text-foreground">{title}</p>
            {text && <p className="line-clamp-6 text-sm leading-relaxed break-words whitespace-pre-line text-muted">{text}</p>}
          </div>
        ) : (
          <p className="text-sm text-muted">{t("forum.previewEmpty")}</p>
        )}
      </div>
    </Card>
  );
}

// The rules beside a post
export function ForumRules() {
  const { t } = useTranslation();
  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <SideTitle icon={ScrollText} tone="blue">
        {t("forum.rulesTitle")}
      </SideTitle>
      <ForumRulesList />
    </Card>
  );
}

// No forum for this company: not approved yet (checked before any call), or
// the API answered 403. `message` is the server's own text when there is one
export function ForumLocked({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <Card padding="lg" className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
        <Lock size={26} aria-hidden />
      </span>
      <h2 className="text-lg font-medium text-foreground">{t("forum.lockedTitle")}</h2>
      <p className="max-w-(--reading-max-width) text-sm text-muted">{message || t("forum.lockedDesc")}</p>
    </Card>
  );
}
