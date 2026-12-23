"use client";

import { ChevronRight, HandCoins } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ButtonLink, IconBadge } from "@/components/ui";
import { useOffers, useSentOffer } from "@/features/offers/hooks/useOffers";
import { LIVE_LISTING_MS } from "@/helpers/utils/live-polling";
import { SentOfferCard } from "./offer-card";
import Link from "@/i18next/navigation";

const LIVE = { every: LIVE_LISTING_MS };

// On someone else's load: the offer my company sent, and "Make an offer". Who may offer is the
// server's decision (canMakeOffer): an approved carrier or combo company, once at a time, on an
// active load. A server without offers doesn't send canMakeOffer, and nothing is shown
export function MakeOffer({ cargo }: { cargo: CargoDetails }) {
  const { t } = useTranslation();
  const isShown = !cargo.isMine && cargo.canMakeOffer != null;
  const { data: offer, isPending } = useSentOffer(cargo.id, isShown, LIVE);
  if (!isShown || isPending) return null;
  // Never next to an offer that still stands; after a declined one the company may offer again
  const canOffer = cargo.canMakeOffer && (!offer || offer.status === "declined");
  return (
    <>
      {offer && <SentOfferCard offer={offer} id={cargo.id} />}
      {canOffer && (
        <ButtonLink href={`/offers/make?id=${encodeURIComponent(cargo.id)}`} variant="accent-soft" size="lg" fullWidth>
          <HandCoins size={20} aria-hidden /> {t("offers.make")}
        </ButtonLink>
      )}
    </>
  );
}

// "2 offers ›" on my own load's page. Nothing is shown without a waiting or accepted offer
export function ReceivedOffersLink({ cargoId }: { cargoId: string }) {
  const { t } = useTranslation();
  const { data: offers } = useOffers(cargoId, true, LIVE);
  const count = offers?.filter((offer) => offer.status !== "declined").length;
  if (!count) return null;
  return (
    <Link
      href={`/offers/${encodeURIComponent(cargoId)}`}
      className="flex items-center gap-3 rounded-3xl border border-accent/30 bg-accent-soft p-4 transition-colors duration-(--duration-fast) outline-none hover:border-accent/60 focus-visible:ring-2 focus-visible:ring-focus"
    >
      <IconBadge icon={HandCoins} tone="green" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-base font-semibold text-foreground">{t("offers.count", { count })}</span>
        <span className="text-sm text-muted">{t("notifications.actions.viewOffers")}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
    </Link>
  );
}
