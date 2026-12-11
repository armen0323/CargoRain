import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Separator } from "./separator";
import { Skeleton } from "./skeleton";

// Icon bubble tones from load-board features/account/components/settings-group.tsx
const TONES = {
  violet: "bg-violet-500/15 text-violet-500",
  pink: "bg-pink-500/15 text-pink-500",
  blue: "bg-blue-500/15 text-blue-500",
  amber: "bg-amber-500/15 text-amber-500",
  green: "bg-green-500/15 text-green-500",
  teal: "bg-teal-500/15 text-teal-500",
  indigo: "bg-indigo-500/15 text-indigo-500",
  red: "bg-red-500/15 text-red-500",
} as const;

export type SettingsTone = keyof typeof TONES;

interface SettingsRowProps {
  icon: LucideIcon;
  tone: SettingsTone;
  label: ReactNode;
  // Short text before the chevron, e.g. the current language
  value?: ReactNode;
  // Replaces the chevron, e.g. a Switch
  right?: ReactNode;
  href?: string;
  onClick?: () => void;
  isDisabled?: boolean;
  isDestructive?: boolean;
}

export function SettingsRow({ icon: Icon, tone, label, value, right, href, onClick, isDisabled, isDestructive }: SettingsRowProps) {
  const isPressable = !!href || !!onClick;
  const content = (
    <>
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", TONES[tone])}>
        <Icon size={17} aria-hidden />
      </span>
      {/* The value moves under the label when both don't fit (support email on a phone) */}
      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <span className={cn("max-w-full truncate text-base font-medium", isDestructive ? "text-danger" : "text-foreground")}>{label}</span>
        {value != null && <span className="max-w-full truncate text-sm text-muted">{value}</span>}
      </span>
      {right ?? (isPressable && <ChevronRight size={18} className="text-muted" aria-hidden />)}
    </>
  );
  const classes = cn(
    "flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left",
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
// sits under the surface (how the settings in it behave)
export function SettingsGroup({ title, note, children }: { title: ReactNode; note?: ReactNode; children: ReactNode }) {
  const rows = flatten(children);
  return (
    <section className="flex flex-col gap-2">
      <h3 className="px-1 text-sm text-muted">{title}</h3>
      <div className="overflow-hidden rounded-3xl bg-surface py-1 shadow-surface">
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
