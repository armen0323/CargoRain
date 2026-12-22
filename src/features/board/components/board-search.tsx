"use client";

import { ArrowLeftRight, SlidersHorizontal, Star } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { Button, Chip, DatePicker, Surface, ToneDot, Tooltip } from "@/components/ui";
import { BOARD_QUICK_TRUCK_TYPES, loadTypes, TRUCK_TYPE_TONES } from "@/consts";
import { countFilterFields, defaultFilterValues, getFilterLabel } from "@/helpers/utils/board-filters";
import { getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { cn } from "@/helpers/utils/cn";
import { useActiveFilterValues, useBoardFiltersStore, type BoardKind } from "@/store/board-filters.store";
import { SavedFiltersBar } from "./saved-filters-bar";

const toDayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const fromDayKey = (key?: string) => {
  if (!key) return undefined;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

function FromDot() {
  return <span aria-hidden className="size-2.5 shrink-0 rounded-full border-[2.5px] border-accent" />;
}
function ToDot() {
  return <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-success" />;
}

// One labelled field of the route bar: "● From" over the field
function RouteField({ id, label, dot, className, children }: { id: string; label: string; dot?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-1 flex-col pt-2 pb-1", className)}>
      <label htmlFor={id} className="flex items-center gap-1.5 px-3 text-xs font-medium text-muted">
        {dot}
        {label}
      </label>
      {children}
    </div>
  );
}

// What the board is searching, in words: the route, the day and how many filters
export function useSearchSummary(board: BoardKind) {
  const { t } = useTranslation();
  const values = useActiveFilterValues(board);
  const shortPlace = (place?: PlaceLocation) => place?.address.split(",")[0].trim() ?? t("common.any");
  const day = fromDayKey(values?.day);
  const filterCount = countFilterFields(values);
  return {
    route: values?.pickup || values?.delivery ? `${shortPlace(values.pickup)} → ${shortPlace(values.delivery)}` : t("web.boardPage.routeAny"),
    day: day ? `${day.getDate()} ${t("web.datePicker.monthsOf").split(",")[day.getMonth()]}` : t("web.boardPage.anyDayLong"),
    filterCount,
    filtersLabel: filterCount ? `${t("common.filters")}, ${filterCount}` : t("common.filters"),
  };
}

interface BoardSearchProps {
  board: BoardKind;
  // Loads / Trucks switch, for combo companies
  tabs?: ReactNode;
  // Opens the filter sheet on the active filter (null: a new one)
  onOpenFilters: () => void;
  // Phones: the route opens in a sheet
  onOpenRouteSheet: () => void;
  onEditFilter: (filterId: string) => void;
}

// The Board's search, on the accent's tint (mobile: board header + route sheet):
// the switch and Filters, the route bar (from ⇄ to | day), quick chips for the
// truck type, FTL/LTL and favorite companies, then the saved filters.
// A new route is saved as a filter chip; chips and the day narrow the active filter.
export function BoardSearch({ board, tabs, onOpenFilters, onOpenRouteSheet, onEditFilter }: BoardSearchProps) {
  const { t } = useTranslation();
  const fromId = useId();
  const toId = useId();
  const dayId = useId();
  const values = useActiveFilterValues(board);
  const saveFilter = useBoardFiltersStore((s) => s.saveFilter);
  const patchActiveFilter = useBoardFiltersStore((s) => s.patchActiveFilter);
  const isTruck = board === "truck";
  const summary = useSearchSummary(board);
  const { filterCount, filtersLabel } = summary;

  const setRoute = (pickup?: PlaceLocation, delivery?: PlaceLocation) => saveFilter(board, { ...defaultFilterValues(), ...values, pickup, delivery });
  const day = fromDayKey(values?.day);

  const truckChips = values?.truckType && !BOARD_QUICK_TRUCK_TYPES.includes(values.truckType) ? [...BOARD_QUICK_TRUCK_TYPES, values.truckType] : BOARD_QUICK_TRUCK_TYPES;
  const chip = (key: string, label: ReactNode, isOn: boolean, onToggle: () => void, start: ReactNode) => (
    <Chip key={key} size="filter" variant="outline" color={isOn ? "inverse" : "default"} aria-pressed={isOn} onClick={onToggle}>
      {start}
      {label}
    </Chip>
  );

  return (
    <Surface variant="tint" className="flex flex-col gap-3.5">
      <div className={cn("flex items-center justify-between gap-3", !tabs && "max-md:hidden")}>
        <div className="min-w-0 max-md:flex-1">{tabs}</div>
        <Button variant="surface" size="sm" onClick={onOpenFilters} aria-label={filtersLabel} className="max-md:hidden">
          <SlidersHorizontal size={16} aria-hidden /> {t("common.filters")}
          {filterCount > 0 && (
            <Chip size="sm" color="accent" variant="primary">
              {filterCount}
            </Chip>
          )}
        </Button>
      </div>

      {/* md+: the route bar */}
      <Surface padding="none" className="flex items-center gap-1 pr-1 max-md:hidden">
        <RouteField id={fromId} label={t("web.boardPage.from")} dot={<FromDot />}>
          <LocationSelect
            id={fromId}
            variant="ghost"
            icon={false}
            value={values?.pickup}
            onChange={(pickup) => setRoute(pickup, values?.delivery)}
            placeholder={t("web.boardPage.placePlaceholder")}
          />
        </RouteField>
        <Tooltip content={t("web.boardPage.swap")}>
          <Button
            variant="outline"
            size="xs"
            isIconOnly
            aria-label={t("web.boardPage.swap")}
            disabled={!values?.pickup && !values?.delivery}
            onClick={() => setRoute(values?.delivery, values?.pickup)}
          >
            <ArrowLeftRight size={16} aria-hidden />
          </Button>
        </Tooltip>
        <RouteField id={toId} label={t("web.boardPage.to")} dot={<ToDot />}>
          <LocationSelect
            id={toId}
            variant="ghost"
            icon={false}
            value={values?.delivery}
            onChange={(delivery) => setRoute(values?.pickup, delivery)}
            placeholder={t(isTruck ? "truck.anyDirection" : "load.anyDestination")}
          />
        </RouteField>
        <span aria-hidden className="h-9 w-px shrink-0 bg-border" />
        <RouteField id={dayId} label={t(isTruck ? "truck.availableFrom" : "web.boardPage.pickUpDay")} className="max-w-52">
          <DatePicker
            id={dayId}
            variant="ghost"
            value={day}
            min="today"
            isClearable
            placeholder={t("web.boardPage.anyDay")}
            onChange={(date) => patchActiveFilter(board, { day: date ? toDayKey(date) : undefined })}
          />
        </RouteField>
      </Surface>

      {/* Phones: one button opens the route sheet, Filters beside it */}
      <div className="flex gap-2 md:hidden">
        <Button variant="surface" size="lg" onClick={onOpenRouteSheet} className="min-w-0 flex-1 justify-start gap-3 text-left">
          <span aria-hidden className="flex flex-col items-center gap-0.5">
            <FromDot />
            <span className="h-2 w-0.5 bg-border" />
            <ToDot />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-base font-semibold text-foreground">{summary.route}</span>
            <span className="truncate text-xs font-normal text-muted">{summary.day}</span>
          </span>
        </Button>
        <span className="relative inline-flex">
          <Button variant="surface" size="lg" isIconOnly onClick={onOpenFilters} aria-label={filtersLabel}>
            <SlidersHorizontal size={20} aria-hidden />
          </Button>
          {filterCount > 0 && (
            <Chip size="sm" color="accent" variant="primary" className="pointer-events-none absolute -top-1 -right-1">
              {filterCount}
            </Chip>
          )}
        </span>
      </div>

      <div role="toolbar" aria-label={t("common.filters")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {truckChips.map((type) =>
          chip(
            type,
            getTruckTypeLabel(type, t),
            values?.truckType === type,
            () => patchActiveFilter(board, { truckType: values?.truckType === type ? "" : type }),
            <ToneDot tone={TRUCK_TYPE_TONES[type] ?? "blue"} />,
          ),
        )}
        {loadTypes.map((type) =>
          chip(
            type.value,
            type.value,
            values?.shipmentType === type.value,
            () => patchActiveFilter(board, { shipmentType: values?.shipmentType === type.value ? "" : type.value }),
            undefined,
          ),
        )}
        {chip(
          "favorites",
          <>
            <span className="md:hidden">{t("load.favoritesOnlyChip")}</span>
            <span className="max-md:hidden">{t("tabs.favoriteCompanies")}</span>
          </>,
          !!values?.favoriteCompanies,
          () => patchActiveFilter(board, { favoriteCompanies: !values?.favoriteCompanies }),
          <Star size={14} className={values?.favoriteCompanies ? "fill-current" : "text-danger"} aria-hidden />,
        )}
      </div>

      <div className="empty:hidden">
        <SavedFiltersBar board={board} onEdit={onEditFilter} />
      </div>
    </Surface>
  );
}

// "124 loads · Refrigerated" over the list, with the order
export function BoardListHeader({ board, total, sort }: { board: BoardKind; total?: number; sort: ReactNode }) {
  const { t } = useTranslation();
  const values = useActiveFilterValues(board);
  const label = values ? getFilterLabel(values, t) : "";
  return (
    <div className="flex min-h-10 items-center justify-between gap-3">
      <h2 className="min-w-0 truncate text-lg font-semibold text-foreground">
        {total != null && t(board === "truck" ? "web.boardPage.trucksCount" : "web.boardPage.loadsCount", { count: total })}
        {label && <span className="text-base font-normal text-muted"> · {label}</span>}
      </h2>
      {sort}
    </div>
  );
}
