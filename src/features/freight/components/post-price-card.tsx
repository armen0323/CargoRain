"use client";

import { DollarSign, Mail, MessageCircle, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BottomActionBar } from "@/components/layout/app-shell";
import { ButtonLink, Card } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { formatPrice, formatRouteDistance, getTruckTypeLabel, parsePrice } from "@/helpers/utils/cargo-format";
import { getViberUrl, getWhatsAppUrl } from "@/helpers/utils/contact-links";
import { trackContactTap } from "@/services/contact-tap.service";
import { getMainContact, type PostSummary } from "./post-summary";
import { FEATURES } from "@/consts/features";

function usePrice(post: PostSummary) {
  const { i18n } = useTranslation();
  // The API sends the price as a decimal string ("3900.00"), or null
  const price = parsePrice(post.price);
  const km = (post.distanceM ?? 0) / 1000;
  if (price == null) return null;
  return {
    total: formatPrice(price, i18n.language),
    perKm: FEATURES.pricePerKm && km >= 1 ? `$${new Intl.NumberFormat(i18n.language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price / km)}` : undefined,
  };
}

interface MessengerLinksProps {
  post: PostSummary;
  // On the price card's accent ground
  onAccent?: boolean;
  className?: string;
}

// WhatsApp and Viber, side by side
export function MessengerLinks({ post, onAccent, className }: MessengerLinksProps) {
  const { t } = useTranslation();
  if (post.isMine || !post.company) return null;
  const { whatsAppNumber, viberNumber } = post.company;
  if (!whatsAppNumber && !viberNumber) return null;
  const variant = onAccent ? "on-accent-soft" : "quiet";
  return (
    <div className={cn("flex gap-2.5", className)}>
      {whatsAppNumber && (
        <ButtonLink
          href={getWhatsAppUrl(whatsAppNumber)}
          target="_blank"
          rel="noopener noreferrer"
          variant={variant}
          size="sm"
          className="min-w-0 flex-1"
          onClick={() => trackContactTap(post.type, post.id, "whatsapp")}
        >
          <MessageCircle size={18} className={onAccent ? undefined : "text-whatsapp"} aria-hidden /> {t("account.whatsapp")}
        </ButtonLink>
      )}
      {viberNumber && (
        <ButtonLink href={getViberUrl(viberNumber)} variant={variant} size="sm" className="min-w-0 flex-1" onClick={() => trackContactTap(post.type, post.id, "viber")}>
          <MessageCircle size={18} className={onAccent ? undefined : "text-viber"} aria-hidden /> {t("account.viber")}
        </ButtonLink>
      )}
    </div>
  );
}

// "Call", or "Write an email" when there is no phone
function ContactButton({ post, isCompact }: { post: PostSummary; isCompact?: boolean }) {
  const { t } = useTranslation();
  const contact = getMainContact(post);
  if (!contact) return null;
  const Icon = contact.channel === "phone" ? Phone : Mail;
  return (
    <ButtonLink href={contact.url} variant="on-accent" size={isCompact ? "md" : "lg"} fullWidth={!isCompact} onClick={() => trackContactTap(post.type, post.id, contact.channel)}>
      <Icon size={isCompact ? 18 : 20} aria-hidden /> {t(contact.channel === "phone" ? "load.callContact" : "web.loadPage.writeEmail")}
    </ButtonLink>
  );
}

// The price and every quick way to answer the post, on the accent: the page's main action
export function PostPriceCard({ post, className }: { post: PostSummary; className?: string }) {
  const { t } = useTranslation();
  const price = usePrice(post);
  const note = price ? price.perKm && t("web.loadPage.perKm", { price: price.perKm }) : !post.isMine && t("web.loadPage.negotiableHint");
  return (
    <Card variant="accent" padding="lg" className={cn("flex flex-col gap-3.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span className={cn("font-bold wrap-break-word tabular-nums", price ? "text-2xl" : "text-xl")}>{price ? price.total : t("load.negotiable")}</span>
          {note && <span className="text-sm tabular-nums">{note}</span>}
        </div>
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-foreground/15">
          <DollarSign size={20} />
        </span>
      </div>
      <ContactButton post={post} />
      <MessengerLinks post={post} onAccent />
    </Card>
  );
}

// Phones: the price and the main contact stay in reach while the page scrolls
export function PostContactBar({ post }: { post: PostSummary }) {
  const { t, i18n } = useTranslation();
  const price = usePrice(post);
  const facts = [post.distanceM != null && formatRouteDistance(post.distanceM, i18n.language, t), getTruckTypeLabel(post.truckType, t)].filter(Boolean).join(" · ");
  return (
    <BottomActionBar variant="accent">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className={cn("truncate font-bold tabular-nums", price ? "text-xl" : "text-base max-[23rem]:text-sm max-[22rem]:text-xs")}>
          {price ? price.total : t("load.negotiable")}
        </span>
        <span className="truncate text-xs tabular-nums">{price?.perKm ? t("web.boardPage.perKm", { price: price.perKm }) : facts}</span>
      </div>
      <ContactButton post={post} isCompact />
    </BottomActionBar>
  );
}
