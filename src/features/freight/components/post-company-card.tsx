"use client";

import { ArrowRight, Mail, Phone, Star, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, ButtonLink, Card, IconBadge, toneFromText, Tooltip, type IconTone } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { getEmailUrl, getPhoneUrl } from "@/helpers/utils/contact-links";
import { trackContactTap, type ContactChannel } from "@/services/contact-tap.service";
import { CompanyRatingLink, LatestReviews, NoReviews } from "./company-reviews";
import { getEmails, getMainContact, getPhones, type PostSummary } from "./post-summary";
import { MessengerLinks } from "./post-price-card";

// A long address wraps after its @, not in the middle of a word
function BreakableEmail({ email }: { email: string }) {
  const [name, host] = email.split("@");
  return (
    <>
      {name}@<wbr />
      {host}
    </>
  );
}

interface PostCompanyCardProps {
  post: PostSummary;
  // Truck page: the rating as a block that opens the reviews, the latest of them under few contacts
  hasReviews?: boolean;
  className?: string;
}

// Who posted the load or truck: the company and the way to its profile, the person to talk to and their
// phones and emails. As tall as its content; only the reviews stretch it to the height that is left
export function PostCompanyCard({ post, hasReviews, className }: PostCompanyCardProps) {
  const { t } = useTranslation();
  const { company, postedBy, rating } = post;
  if (!company) return null;
  const type = company.companyType ? t(`auth.companyTypes.${company.companyType}.title`) : t("load.postedByCompany");
  const about = [type, [company.city, company.country].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  const phones = getPhones(post);
  const emails = getEmails(post);
  const contacts: { channel: ContactChannel; icon: LucideIcon; tone: IconTone; label: string; value: string; url: string }[] = [
    ...phones.map((value) => ({
      channel: "phone" as const,
      icon: Phone,
      tone: "blue" as const,
      label: postedBy && value === postedBy.phoneNumber ? t("load.posterPhone", { name: postedBy.fullName }) : t("account.phoneNumber"),
      value,
      url: getPhoneUrl(value),
    })),
    ...emails.map((value) => ({
      channel: "email" as const,
      icon: Mail,
      tone: "indigo" as const,
      label: postedBy && value === postedBy.email ? t("load.posterEmail", { name: postedBy.fullName }) : t("auth.email"),
      value,
      url: getEmailUrl(value),
    })),
  ];

  // Few contacts leave room for what others say about the company
  const isSparse = !postedBy && contacts.length < 2;
  const showsReviews = !!(hasReviews && isSparse && rating && company.id);
  const isUnrated = showsReviews && !rating?.count;

  return (
    <Card padding="lg" className={cn("flex min-w-0 flex-col gap-3 border border-border/60 pb-2 tall:gap-4", showsReviews ? "flex-auto" : "md:max-xl:self-start", className)}>
      <div className="flex items-center gap-3">
        <Avatar name={company.companyName} size="card" shape="square" tone={toneFromText(company.companyName)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-lg font-semibold wrap-break-word text-foreground">{company.companyName}</h2>
          <span className="text-sm wrap-break-word text-muted">{about}</span>
          {rating && !hasReviews && (
            <span className="flex items-center gap-1.5 text-sm text-muted tabular-nums">
              <Star size={16} className="shrink-0 fill-current text-warning" aria-hidden />
              {rating.average != null ? `${rating.average.toFixed(1)} · ${rating.count} ${t("common.reviews")}` : t("load.noReviewsYet")}
            </span>
          )}
        </div>
        <Tooltip content={t("web.favoriteCompanies.openProfile")}>
          <ButtonLink href={post.companyHref ?? "#"} variant="quiet" isIconOnly aria-label={t("web.favoriteCompanies.openProfile")}>
            <ArrowRight size={18} className="text-accent-strong" aria-hidden />
          </ButtonLink>
        </Tooltip>
      </div>
      {hasReviews && !isUnrated && rating && company.id && <CompanyRatingLink companyId={company.id} rating={rating} />}
      {postedBy && (
        <div className="flex items-center gap-3 rounded-2xl bg-background px-3 py-2 tall:py-3">
          <Avatar name={postedBy.fullName} size="sm" tone={toneFromText(postedBy.fullName)} />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-base font-semibold text-foreground">{postedBy.fullName}</span>
            <span className="text-xs text-muted">{t(`account.team.roles.${postedBy.role}`)}</span>
          </div>
        </div>
      )}
      {contacts.length > 0 && (
        <ul className="flex flex-col">
          {contacts.map(({ channel, icon, tone, label, value, url }) => (
            <li key={url} className="flex flex-col border-t border-border/60">
              <a
                href={url}
                onClick={() => trackContactTap(post.type, post.id, channel)}
                className="-mx-2 my-1 flex items-center gap-3 rounded-2xl px-2 py-1.5 xl:my-0.5 xl:py-1 transition-colors duration-(--duration-fast) outline-none hover:bg-default-soft focus-visible:ring-2 focus-visible:ring-focus"
              >
                <IconBadge icon={icon} tone={tone} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn("text-xs text-muted", contacts.length > 2 && "xl:sr-only tall:not-sr-only")}>{label}</span>
                  <span className={cn("font-medium wrap-anywhere text-foreground tabular-nums", value.length > 18 ? "text-sm" : "text-base")}>
                    {channel === "email" ? <BreakableEmail email={value} /> : value}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-muted" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
      {showsReviews && (isUnrated ? <NoReviews /> : <LatestReviews companyId={company.id!} count={rating!.count} />)}
      {/* On phones the price card gives way to the call bar, so its messengers move here */}
      {getMainContact(post) && <MessengerLinks post={post} className="pb-3 md:hidden" />}
    </Card>
  );
}
