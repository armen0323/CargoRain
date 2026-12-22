"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { useNow } from "@/helpers/hooks/useNow";
import { formatFullDate } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { Button } from "./button";
import { fieldVariants } from "./field";
import { PopoverPanel, usePopover } from "./popover";

interface DatePickerProps {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  // Days before `min` / after `max` can't be picked; "today" = no past days
  min?: Date | "today";
  max?: Date;
  placeholder?: string;
  // ghost: no fill, inside another surface (Board search)
  variant?: "primary" | "secondary" | "ghost";
  // Shows "Clear" in the calendar (optional dates only)
  isClearable?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  ref?: Ref<HTMLButtonElement>;
  onBlur?: () => void;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const addMonths = (date: Date, months: number) => {
  // Keep the day, clamped to the target month's length (31 Jan + 1 → 28/29 Feb)
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), last));
};
const isSameDay = (a?: Date, b?: Date) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

// A date field that opens a themed month calendar (the native date popup can't
// be styled and ignores the app's language). Weeks start on Monday, except in
// English. Keyboard: arrows move a day / week, PageUp/PageDown a month,
// Home/End the week's ends, Enter picks, Escape closes.
export function DatePicker({ value, onChange, min, max, placeholder, variant, isClearable, disabled, id, name, ref, onBlur, className, ...aria }: DatePickerProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { isOpen, setIsOpen, triggerRef, panelRef, position } = usePopover<HTMLButtonElement>("bottom-start", { maxHeight: 440, minSpace: 380 });
  const gridId = useId();
  const dialogId = useId();
  // The clock via useNow (null while prerendering, so server and client HTML match)
  const now = useNow();
  const today = startOfDay(now ? new Date(now) : new Date(0));
  const minDay = min === "today" ? today : min && startOfDay(min);
  const maxDay = max && startOfDay(max);
  const isOutOfRange = (date: Date) => (!!minDay && date < minDay) || (!!maxDay && date > maxDay);
  // The keyboard-focused day; its month is the one shown
  const [focused, setFocused] = useState<Date>(() => value ?? today);
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());

  const weekStart = locale.startsWith("en") ? 0 : 1;
  // Names come from the translations: browsers' Intl data often lacks Armenian
  const monthNames = t("web.datePicker.months").split(",");
  const weekdayNames = t("web.datePicker.weekdays").split(",");
  const weekdays = Array.from({ length: 7 }, (_, i) => weekdayNames[(i + weekStart) % 7]);
  const formatDate = (date: Date) => formatFullDate(date, t);

  const year = focused.getFullYear();
  const month = focused.getMonth();
  // Standalone month name ("Декабрь", not the genitive "декабря" used with a day)
  const monthTitle = `${monthNames[month]} ${year}`;
  const days = useMemo(() => {
    const first = new Date(year, month, 1);
    const lead = (first.getDay() - weekStart + 7) % 7;
    const count = new Date(year, month + 1, 0).getDate();
    // Whole weeks; days of the next/previous month stay blank
    return Array.from({ length: Math.ceil((lead + count) / 7) * 7 }, (_, i) => (i < lead || i >= lead + count ? null : new Date(year, month, i - lead + 1)));
  }, [year, month, weekStart]);

  const label = value ? formatDate(value) : undefined;

  // Focus follows `focused` once the calendar has rendered that day
  const shouldFocus = useRef(false);
  const focusDay = (date: Date) => {
    shouldFocus.current = true;
    setFocused(date);
  };
  useEffect(() => {
    if (!isOpen || !shouldFocus.current) return;
    shouldFocus.current = false;
    dayRefs.current.get(dayKey(focused))?.focus({ preventScroll: true });
  }, [isOpen, focused]);

  const open = () => {
    const start = value ?? (minDay && today < minDay ? minDay : today);
    setIsOpen(true);
    focusDay(start);
  };

  const close = (refocus = true) => {
    setIsOpen(false);
    onBlur?.();
    if (refocus) triggerRef.current?.focus();
  };

  const pick = (date: Date | undefined) => {
    onChange(date);
    close();
  };

  const onGridKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, -1),
      PageDown: () => addMonths(focused, 1),
      Home: () => addDays(focused, -((focused.getDay() - weekStart + 7) % 7)),
      End: () => addDays(focused, 6 - ((focused.getDay() - weekStart + 7) % 7)),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    focusDay(move());
  };

  const showMonth = (delta: number) => setFocused(addMonths(focused, delta));
  const prevMonthEnd = new Date(year, month, 0);
  const nextMonthStart = new Date(year, month + 1, 1);

  return (
    <>
      <button
        ref={(el) => {
          triggerRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        aria-label={aria["aria-label"]}
        aria-invalid={aria["aria-invalid"]}
        aria-describedby={aria["aria-describedby"]}
        disabled={disabled}
        onClick={() => (isOpen ? close(false) : open())}
        className={fieldVariants({ variant, className: cn("flex cursor-pointer items-center gap-2 text-left", isOpen && "ring-2 ring-focus", className) })}
      >
        <CalendarDays size={18} aria-hidden className="shrink-0 text-muted" />
        <span className={cn("flex-1 truncate", !label && "text-field-placeholder")}>{label ?? placeholder ?? t("web.datePicker.placeholder")}</span>
      </button>
      {name && <input type="hidden" name={name} value={value ? dayKey(value) : ""} />}

      <PopoverPanel isOpen={isOpen} panelRef={panelRef} position={position} className="w-80 max-w-[calc(100vw-1rem)] p-3">
        <div
          role="dialog"
          id={dialogId}
          aria-label={monthTitle}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              close();
            }
          }}
          className="flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" isIconOnly aria-label={t("web.datePicker.prevMonth")} disabled={!!minDay && prevMonthEnd < minDay} onClick={() => showMonth(-1)}>
              <ChevronLeft size={18} aria-hidden />
            </Button>
            <p className="text-base font-semibold text-foreground" aria-live="polite">
              {monthTitle}
            </p>
            <Button variant="ghost" size="sm" isIconOnly aria-label={t("web.datePicker.nextMonth")} disabled={!!maxDay && nextMonthStart > maxDay} onClick={() => showMonth(1)}>
              <ChevronRight size={18} aria-hidden />
            </Button>
          </div>

          <div role="grid" id={gridId} aria-label={monthTitle} onKeyDown={onGridKeyDown} className="grid grid-cols-7 gap-y-1">
            <div role="row" className="contents">
              {weekdays.map((day) => (
                <span key={day} role="columnheader" className="flex h-8 items-center justify-center text-xs font-medium text-muted">
                  {day}
                </span>
              ))}
            </div>
            {Array.from({ length: days.length / 7 }, (_, week) => (
              <div key={week} role="row" className="contents">
                {days.slice(week * 7, week * 7 + 7).map((date, i) => {
                  if (!date) return <span key={i} role="gridcell" />;
                  const isSelected = isSameDay(date, value);
                  const isToday = isSameDay(date, today);
                  const isDisabled = isOutOfRange(date);
                  return (
                    <span key={i} role="gridcell" aria-selected={isSelected} className="flex justify-center">
                      <button
                        ref={(el) => {
                          if (el) dayRefs.current.set(dayKey(date), el);
                          else dayRefs.current.delete(dayKey(date));
                        }}
                        type="button"
                        tabIndex={isSameDay(date, focused) ? 0 : -1}
                        disabled={isDisabled}
                        aria-label={formatDate(date)}
                        aria-current={isToday ? "date" : undefined}
                        onClick={() => pick(date)}
                        onFocus={() => !isSameDay(date, focused) && setFocused(date)}
                        className={cn(
                          "flex size-10 items-center justify-center rounded-full text-sm tabular-nums transition-colors duration-(--duration-fast)",
                          "focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none",
                          "disabled:cursor-not-allowed disabled:text-muted disabled:opacity-(--opacity-disabled)",
                          isSelected
                            ? "bg-accent font-semibold text-accent-foreground"
                            : cn("text-foreground enabled:hover:bg-default-soft", isToday && "font-semibold text-accent-strong ring-1 ring-accent/50 ring-inset"),
                        )}
                      >
                        {date.getDate()}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-separator pt-2">
            <Button variant="ghost" size="sm" disabled={isOutOfRange(today)} onClick={() => pick(today)}>
              {t("web.datePicker.today")}
            </Button>
            {isClearable && value && (
              <Button variant="ghost" size="sm" onClick={() => pick(undefined)}>
                {t("web.datePicker.clear")}
              </Button>
            )}
          </div>
        </div>
      </PopoverPanel>
    </>
  );
}
