"use client";

import { Map as MapIcon, MapPin, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { InputGroup, PopoverPanel, Spinner, Tooltip, usePopover } from "@/components/ui";
import useSearchAddress, { type PlaceSuggestion } from "@/helpers/hooks/useSearchAddress";
import { getGeoErrorMessage } from "@/helpers/utils/api-error";
import { cn } from "@/helpers/utils/cn";
import { MapPickerDialog } from "./map-picker";

interface LocationSelectProps {
  value?: PlaceLocation;
  onChange: (place: PlaceLocation | undefined) => void;
  placeholder?: string;
  icon?: ReactNode;
  // ghost: no fill, when the field sits inside another surface (Board toolbar)
  variant?: "primary" | "secondary" | "ghost";
  id?: string;
  autoFocus?: boolean;
  // Adds "Choose on the map": click a point instead of searching by name (add / edit a load or truck)
  allowPickOnMap?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

// Settlement picker (mobile: components/select-location, a search sheet):
// a combobox that searches GET /geo/search as you type. Arrow keys move
// through the suggestions, Enter picks, Esc closes; the clear button resets.
export function LocationSelect({ value, onChange, placeholder, icon, variant, id, autoFocus, allowPickOnMap, ...aria }: LocationSelectProps) {
  const { t } = useTranslation();
  const listId = useId();
  const search = useSearchAddress();
  const { isOpen, setIsOpen, triggerRef, panelRef, position } = usePopover<HTMLDivElement>();
  const [active, setActive] = useState(0);
  // While the user types, the field shows their text instead of the chosen place
  const [isEditing, setIsEditing] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const mapButtonRef = useRef<HTMLButtonElement>(null);

  const pick = ({ lat, lng, place_id, address }: PlaceSuggestion) => {
    onChange({ lat, lng, place_id, address });
    setIsEditing(false);
    setIsOpen(false);
    search.reset();
  };

  const clear = () => {
    onChange(undefined);
    search.reset();
    setIsEditing(false);
  };

  const openMap = () => {
    // Focus comes back here when the map closes; on the field it would open the suggestions again
    mapButtonRef.current?.focus();
    setIsOpen(false);
    setIsMapOpen(true);
  };

  const options = search.predictions;
  const status = !search.hasQuery
    ? t("load.searchPlaceHint")
    : search.error
      ? getGeoErrorMessage(search.error, t)
      : options.length === 0 && !search.isSearching
        ? t("load.noPlacesFound")
        : null;

  return (
    <div ref={triggerRef}>
      <InputGroup
        id={id}
        variant={variant}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={isOpen && options[active] ? `${listId}-${active}` : undefined}
        {...aria}
        autoFocus={autoFocus}
        autoComplete="off"
        placeholder={placeholder ?? t("load.searchPlacePlaceholder")}
        value={isEditing ? search.inputText : (value?.address ?? "")}
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          setIsEditing(true);
          setIsOpen(true);
          setActive(0);
          search.onInputChange(e.target.value);
        }}
        onBlur={() => {
          // Typed but didn't pick: show the chosen place again
          if (!panelRef.current?.matches(":hover")) setIsEditing(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setIsOpen(true);
            if (options.length) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
          } else if (e.key === "Enter" && isOpen && options[active]) {
            e.preventDefault();
            pick(options[active]);
          } else if (e.key === "Escape" && isOpen) {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen(false);
            setIsEditing(false);
          }
        }}
        start={icon ?? <MapPin size={18} aria-hidden />}
        end={
          value || search.inputText || allowPickOnMap ? (
            <span className="flex items-center gap-1.5">
              {(value || search.inputText) && (
                <button
                  type="button"
                  onClick={clear}
                  aria-label={t("common.clear")}
                  className="flex size-6 items-center justify-center rounded-full bg-muted/20 text-foreground hover:bg-muted/30"
                >
                  <X size={14} aria-hidden />
                </button>
              )}
              {allowPickOnMap && (
                <Tooltip content={t("load.chooseOnMap")}>
                  <button
                    ref={mapButtonRef}
                    type="button"
                    onClick={openMap}
                    aria-label={t("load.chooseOnMap")}
                    className="-mr-1 flex size-8 items-center justify-center rounded-full text-accent-strong hover:bg-accent-soft"
                  >
                    <MapIcon size={18} aria-hidden />
                  </button>
                </Tooltip>
              )}
            </span>
          ) : undefined
        }
      />
      <PopoverPanel isOpen={isOpen && (isEditing || !value)} panelRef={panelRef} position={position} matchTriggerWidth>
        {allowPickOnMap && (
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={openMap}
            className="mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-medium text-accent-strong hover:bg-accent-soft"
          >
            <MapIcon size={16} className="shrink-0" aria-hidden />
            {t("load.chooseOnMap")}
          </button>
        )}
        <div role="listbox" id={listId} aria-label={aria["aria-label"]} className="flex flex-col gap-0.5">
          {status ? (
            <p className="px-3 py-2.5 text-sm text-muted">{status}</p>
          ) : options.length === 0 ? (
            <div className="flex justify-center py-3">
              <Spinner size="sm" />
            </div>
          ) : (
            options.map((place, index) => (
              <div
                key={place.place_id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onPointerEnter={() => setActive(index)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(place)}
                className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2", index === active && "bg-default-soft")}
              >
                <MapPin size={16} className="shrink-0 text-muted" aria-hidden />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-base text-foreground">{place.title}</span>
                  {place.subtitle && <span className="truncate text-sm text-muted">{place.subtitle}</span>}
                </span>
              </div>
            ))
          )}
        </div>
      </PopoverPanel>
      {allowPickOnMap && (
        <MapPickerDialog
          isOpen={isMapOpen}
          onOpenChange={setIsMapOpen}
          initial={value}
          onPick={(place) => {
            onChange(place);
            setIsEditing(false);
            search.reset();
          }}
        />
      )}
    </div>
  );
}
