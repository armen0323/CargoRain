import { ChevronRight, type LucideIcon } from "lucide-react";
import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Separator } from "./separator";
import { Skeleton } from "./skeleton";

import { ICON_TONES as TONES, IconBadge, type IconTone } from "./icon-badge";
import Link from "@/i18next/navigation";

export type SettingsTone = IconTone;

interface SettingsRowProps {
  icon: LucideIcon;
  tone: SettingsTone;
  label: ReactNode;
  // A line under the label. Such a row is taller, with a square icon (Account)
  description?: ReactNode;
  // Short text before the chevron, e.g. the current language
  value?: ReactNode;
  // Replaces the chevron, e.g. a Switch
  right?: ReactNode;
  href?: string;
  onClick?: () => void;
  isDisabled?: boolean;
  isDestructive?: boolean;
}

export function SettingsRow({ icon: Icon, tone, label, description, value, right, href, onClick, isDisabled, isDestructive }: SettingsRowProps) {
  const isPressable = !!href || !!onClick;
  const content = (
    <>
      {description ? (
        <IconBadge icon={Icon} tone={tone} size="lg" />
      ) : (
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", TONES[tone])}>
          <Icon size={17} aria-hidden />
        </span>
      )}
      {/* The value moves under the label when both don't fit (support email on a phone) */}
      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <span className="flex max-w-full min-w-0 flex-col gap-0.5">
          <span
            className={cn(
              "text-base leading-snug wrap-break-word",
              description ? "font-semibold" : "font-medium",
              isDestructive ? "text-danger-soft-foreground" : "text-foreground",
            )}
          >
            {label}
          </span>
          {description && <span className="text-sm text-muted">{description}</span>}
        </span>
        {value != null && <span className="max-w-full text-sm wrap-anywhere text-muted">{value}</span>}
      </span>
      {right ?? (isPressable && <ChevronRight size={18} className="text-muted" aria-hidden />)}
    </>
  );
  const classes = cn(
    "flex min-h-14 w-full items-center text-left",
    description ? "flex-1 gap-3.5 px-5 py-3.5" : "gap-3 px-4 py-2.5",
    isPressable && "transition-colors duration-(--duration-fast) hover:bg-surface-hover",
    isDisabled && "pointer-events-none opacity-(--opacity-disabled)",
  );

  if (href && !isDisabled)
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} disabled={isDisabled} className={classes}>
        {content}
      </button>
    );
  return <div className={classes}>{content}</div>;
}

const flatten = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) => (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child]));

// A titled group of rows in one surface, separated by inset hairlines. `note`
// sits under the surface (how the settings in it behave). `isSection`: a page section with a full-size
// heading, whose rows share the height of the column beside it
export function SettingsGroup({ title, note, isSection, children }: { title: ReactNode; note?: ReactNode; isSection?: boolean; children: ReactNode }) {
  const rows = flatten(children);
  return (
    <section className={cn("flex flex-col", isSection ? "h-full gap-3" : "gap-2")}>
      {isSection ? <h2 className="text-lg font-semibold text-foreground">{title}</h2> : <h3 className="px-1 text-sm text-muted">{title}</h3>}
      <div className={cn("overflow-hidden rounded-3xl bg-surface py-1 shadow-surface", isSection && "flex flex-1 flex-col border border-border/60")}>
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 && <Separator className="mx-4 w-auto" />}
            {row}
          </Fragment>
        ))}
      </div>
      {note && <p className="px-1 text-sm text-muted">{note}</p>}
    </section>
  );
}

// A row while its value loads: icon bubble, label and the switch / chevron, at the row's height
export function SettingsRowSkeleton({ hasSwitch }: { hasSwitch?: boolean }) {
  return (
    <div className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5" aria-hidden>
      <Skeleton className="size-9 rounded-full" />
      <Skeleton className="h-4 w-40 max-w-full flex-1 sm:flex-none" />
      <Skeleton className={hasSwitch ? "ms-auto h-6 w-12 rounded-full" : "ms-auto size-4"} />
    </div>
  );
}
