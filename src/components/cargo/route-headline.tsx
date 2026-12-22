import { Compass, Flag, MapPin, Truck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";

interface RouteEnd {
  name: string;
  // Region and country, or the poster's own address
  place?: string;
  // "Pick-up" / "Delivery" unless given
  label?: string;
}

interface RouteHeadlineProps {
  from: RouteEnd;
  to: RouteEnd;
  // Without it only the line shows (a truck free to go anywhere)
  distance?: string;
  // "about 18h 8m on the road"
  duration?: string;
  // A truck that takes any direction: a compass in place of the flag
  isAnywhere?: boolean;
  as?: "h1" | "h2" | "div";
}

function End({ icon: Icon, label, end, className }: { icon: LucideIcon; label: string; end: RouteEnd; className: string }) {
  return (
    <span className="flex min-w-0 items-start gap-3.5 @xl:items-center @xl:gap-3">
      <span aria-hidden className={cn("flex size-12 shrink-0 items-center justify-center rounded-full @xl:size-11", className)}>
        <Icon size={20} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-xs font-medium text-muted">{label}</span>
        <span className="text-xl font-bold wrap-break-word text-foreground @5xl:text-2xl">{end.name}</span>
        {end.place && <span className="text-sm font-normal wrap-break-word text-muted @xl:text-xs @2xl:text-sm">{end.place}</span>}
      </span>
    </span>
  );
}

// A load's or truck's route as the page's headline, on a tinted Surface: pick-up in the accent, delivery
// dark (as the map's pins), the distance and drive time on the dashed line between them.
// Runs down in a narrow block and across in a wide one
export function RouteHeadline({ from, to, distance, duration, isAnywhere, as: Tag = "h1" }: RouteHeadlineProps) {
  const { t } = useTranslation();
  const pill: ReactNode = distance && (
    <span className="flex min-w-0 items-center gap-2.5 rounded-3xl @xl:shrink-0 bg-surface py-2 pr-4 pl-3 text-accent-strong">
      <Truck size={20} className="shrink-0 @xl:@max-2xl:hidden" aria-hidden />
      <span className="flex min-w-0 flex-col">
        <span className="text-base font-bold whitespace-nowrap text-foreground tabular-nums">{distance}</span>
        {duration && <span className="text-xs font-normal text-muted tabular-nums">{duration}</span>}
      </span>
    </span>
  );
  const dash = <span aria-hidden className="hidden min-w-3 flex-1 border-t-2 border-dashed border-accent @2xl:block" />;
  return (
    <div className="@container">
      <Tag className="flex flex-col @xl:flex-row @xl:items-center @xl:gap-3">
        <End icon={MapPin} label={from.label ?? t("load.pickUp")} end={from} className="bg-accent text-accent-foreground" />
        {/* The line starts under the pick-up mark: 48px circle, 2px line in its middle */}
        <span className="ml-5.75 flex border-l-2 border-dashed border-accent py-2.5 pl-9.25 @xl:ml-0 @xl:flex-auto @xl:shrink-0 @xl:justify-center @xl:items-center @xl:gap-2.5 @xl:border-0 @xl:p-0">
          {dash}
          {pill || <span aria-hidden className="h-6 @xl:hidden" />}
          {dash}
        </span>
        <End icon={isAnywhere ? Compass : Flag} label={to.label ?? t("load.delivery")} end={to} className="bg-foreground text-background" />
      </Tag>
    </div>
  );
}
