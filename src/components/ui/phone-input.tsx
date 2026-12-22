"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { DIAL_CODE_LIST } from "@/consts/dial-codes";
import { cn } from "@/helpers/utils/cn";
import { InputGroup } from "./input-group";
import { PopoverPanel, usePopover } from "./popover";

export interface DialCodeOption {
  // ISO country code: unique, unlike `code` (+7 is both RU and KZ). Its name is `common.countries.<value>`
  value: string;
  flag: string;
  code: string;
}

// Flag emoji from the two letters of an ISO code ("AM" → 🇦🇲)
const flagEmoji = (iso: string) => String.fromCodePoint(...[...iso].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));

// Every country, Armenia first (the default); same list as load-board consts/dial-codes
export const DIAL_CODES: DialCodeOption[] = DIAL_CODE_LIST.map(([value, code]) => ({ value, code, flag: flagEmoji(value) }));
const LONGEST_FIRST = [...DIAL_CODES].sort((a, b) => b.code.length - a.code.length);

// Splits a stored number like "+37499123456" into its dial code and the rest.
// Longest code wins so "+375" isn't read as "+3…"; unknown prefixes keep the whole number.
export const splitPhoneNumber = (phone: string | undefined, fallback: DialCodeOption = DIAL_CODES[0]) => {
  const raw = (phone ?? "").replace(/\s/g, "");
  const match = LONGEST_FIRST.find((d) => raw.startsWith(d.code));
  return match ? { dialCode: match, number: raw.slice(match.code.length) } : { dialCode: fallback, number: raw };
};

// Joins the dial code back onto the number; an empty number stays empty
export const joinPhoneNumber = (dialCode: DialCodeOption, number: string) => {
  const digits = number.replace(/\s/g, "");
  return digits ? `${dialCode.code}${digits}` : "";
};

// The open list: a search field over every country. Arrows move, Enter picks, Esc closes
function DialCodeList({ value, onSelect, onClose }: { value: DialCodeOption; onSelect: (option: DialCodeOption) => void; onClose: () => void }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    searchRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const text = query.trim().toLowerCase();
  const digits = text.replace(/^\+/, "");
  const options = DIAL_CODES.map((option) => ({ ...option, name: t(`common.countries.${option.value}`) })).filter(
    (option) => !text || option.name.toLowerCase().includes(text) || option.value.toLowerCase() === text || (/^\d+$/.test(digits) && option.code.slice(1).startsWith(digits)),
  );

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, Math.min(options.length - 1, index + (event.key === "ArrowDown" ? 1 : -1))));
    } else if (event.key === "Enter") {
      // Not the form's submit
      event.preventDefault();
      if (options[active]) onSelect(options[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    } else if (event.key === "Tab") onClose();
  };

  return (
    <div className="flex min-h-0 flex-col gap-1" onKeyDown={onKeyDown}>
      <InputGroup
        ref={searchRef}
        start={<Search size={16} aria-hidden />}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        placeholder={t("auth.searchCountry")}
        aria-label={t("auth.searchCountry")}
        autoComplete="off"
      />
      {options.length ? (
        <ul role="listbox" aria-label={t("auth.searchCountry")} className="min-h-0 overflow-y-auto overscroll-contain">
          {options.map((option, index) => (
            <li
              key={option.value}
              ref={index === active ? activeRef : undefined}
              role="option"
              aria-selected={option.value === value.value}
              onClick={() => onSelect(option)}
              onPointerMove={() => index !== active && setActive(index)}
              className={cn("flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm text-foreground", index === active && "bg-default")}
            >
              <span aria-hidden>{option.flag}</span>
              <span className="min-w-0 flex-1 wrap-break-word">{option.name}</span>
              <span className="text-muted tabular-nums">{option.code}</span>
              <Check size={16} className={option.value === value.value ? "text-accent-strong" : "invisible"} aria-hidden />
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-3 py-4 text-center text-sm text-muted">{t("auth.noCountriesFound")}</p>
      )}
    </div>
  );
}

type PhoneInputProps = Omit<ComponentProps<"input">, "type" | "value" | "onChange"> & {
  variant?: "primary" | "secondary" | "soft";
  value: string;
  onValueChange: (value: string) => void;
  dialCode: DialCodeOption;
  onDialCodeChange: (dialCode: DialCodeOption) => void;
  // Accessible name of the dial-code menu, e.g. "Country code"
  dialCodeLabel: string;
};

// A phone field with a searchable country-code list in front (mobile: components/phone-input)
export function PhoneInput({ value, onValueChange, dialCode, onDialCodeChange, dialCodeLabel, disabled, ...props }: PhoneInputProps) {
  const { t } = useTranslation();
  const { isOpen, setIsOpen, triggerRef, panelRef, position } = usePopover<HTMLButtonElement>();
  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };
  return (
    <InputGroup
      {...props}
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      disabled={disabled}
      value={value}
      // Digits only: letters, spaces and symbols (typed or pasted) are dropped, so the API pattern ^\+?[0-9]+$ always holds
      onChange={(e) => onValueChange(e.target.value.replace(/\D/g, ""))}
      start={
        <>
          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-label={`${dialCodeLabel}: ${t(`common.countries.${dialCode.value}`)} ${dialCode.code}`}
            onClick={() => setIsOpen(!isOpen)}
            className="-ml-1.5 flex h-9 items-center gap-1.5 rounded-xl px-1.5 text-sm font-medium text-foreground transition-colors hover:bg-default-soft disabled:pointer-events-none"
          >
            <span aria-hidden className="text-base">
              {dialCode.flag}
            </span>
            <span className="tabular-nums">{dialCode.code}</span>
            <ChevronDown size={14} className="text-muted" aria-hidden />
          </button>
          <PopoverPanel isOpen={isOpen} panelRef={panelRef} position={position} className="w-80 max-w-[calc(100vw-1rem)] overflow-hidden">
            <DialCodeList
              value={dialCode}
              onClose={close}
              onSelect={({ value: iso, flag, code }) => {
                onDialCodeChange({ value: iso, flag, code });
                close();
              }}
            />
          </PopoverPanel>
          {/* A straight hairline between the code and the number (a border on the rounded button curved like a bracket) */}
          <span aria-hidden className="ml-1.5 h-5 w-px bg-separator" />
        </>
      }
    />
  );
}
