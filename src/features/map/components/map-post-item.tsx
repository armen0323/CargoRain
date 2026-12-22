"use client";

import { DateTile, DayCaption, Price, RouteLine, useCapacityLabel, useLoadPost, useTruckPost, type BoardPost } from "@/components/cargo";
import { Skeleton } from "@/components/ui";
import { getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { useTranslation } from "react-i18next";
import type { MapPost } from "../hooks/useMapPosts";

interface MapPostItemProps {
  isSelected: boolean;
  onSelect: () => void;
  // Pointed at (true) or left (false): its pin on the map stands out
  onHover: (isOver: boolean) => void;
}

// A post in the list beside the map: choosing it draws its route instead of opening it
function PostItem({ post, isSelected, onSelect, onHover }: MapPostItemProps & { post: BoardPost }) {
  const { t } = useTranslation();
  const capacity = useCapacityLabel(post.volume, post.weight);
  const more = post.moreStops?.length;
  return (
    <article
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className={cn(
        "relative flex flex-col gap-3 rounded-2xl border p-3 transition-colors duration-(--duration-fast)",
        isSelected ? "border-accent bg-accent-soft" : "border-border/60 bg-surface hover:border-accent/40 hover:bg-surface-hover",
      )}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        aria-label={`${post.from.name} → ${post.to?.name ?? post.toLabel ?? ""}`}
        onClick={onSelect}
        className="absolute inset-0 cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-focus"
      />
      <div className="flex items-center gap-3">
        <DateTile date={post.date} label={post.dateLabel} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <DayCaption date={post.date} />
          <span className="truncate text-sm font-semibold text-foreground">{getTruckTypeLabel(post.truckType, t)}</span>
          <span className="truncate text-xs text-muted tabular-nums">{capacity}</span>
        </div>
        <Price price={post.price} short className={post.price == null ? undefined : "text-lg"} />
      </div>
      {/* Without its own link: the whole item is one button */}
      <RouteLine post={{ ...post, href: "", moreStops: undefined }} size="sm" />
      {!!more && <span className="-mt-1 truncate text-right text-xs text-muted">+ {post.moreStops?.join(" · ")}</span>}
    </article>
  );
}

function LoadItem({ cargo, ...props }: MapPostItemProps & { cargo: Cargo }) {
  return <PostItem post={useLoadPost(cargo)} {...props} />;
}

function TruckItem({ truck, ...props }: MapPostItemProps & { truck: Truck }) {
  return <PostItem post={useTruckPost(truck)} {...props} />;
}

export function MapPostItem({ post, ...props }: MapPostItemProps & { post: MapPost }) {
  return post.kind === "cargo" ? <LoadItem cargo={post.cargo} {...props} /> : <TruckItem truck={post.truck} {...props} />;
}

export function MapPostsSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-2.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-31 rounded-2xl" />
      ))}
    </div>
  );
}
