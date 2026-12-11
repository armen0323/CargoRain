"use client";

import { Check, ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { InputGroup } from "./input-group";
import { Menu } from "./menu";

export interface DialCodeOption {
  // ISO country code: unique, unlike `code` (+7 is both RU and KZ)
  value: string;
  label: string;
  flag: string;
  code: string;
}

// Same list and order as load-board components/phone-input
export const DIAL_CODES: DialCodeOption[] = [
  { value: "AM", label: "Armenia", flag: "🇦🇲", code: "+374" },
  { value: "RU", label: "Russia", flag: "🇷🇺", code: "+7" },
  { value: "BY", label: "Belarus", flag: "🇧🇾", code: "+375" },
  { value: "KZ", label: "Kazakhstan", flag: "🇰🇿", code: "+7" },
  { value: "KG", label: "Kyrgyzstan", flag: "🇰🇬", code: "+996" },
  { value: "GE", label: "Georgia", flag: "🇬🇪", code: "+995" },
  { value: "UA", label: "Ukraine", flag: "🇺🇦", code: "+380" },
];

// Splits a stored number like "+37499123456" into its dial code and the rest.
// Longest code wins so "+375" isn't read as "+3…"; unknown prefixes keep the whole number.
export const splitPhoneNumber = (phone: string | undefined, fallback: DialCodeOption = DIAL_CODES[0]) => {
  const raw = (phone ?? "").replace(/\s/g, "");
  const match = [...DIAL_CODES].sort((a, b) => b.code.length - a.code.length).find((d) => raw.startsWith(d.code));
  return match ? { dialCode: match, number: raw.slice(match.code.length) } : { dialCode: fallback, number: raw };
};

// Joins the dial code back onto the number; an empty number stays empty
export const joinPhoneNumber = (dialCode: DialCodeOption, number: string) => {
  const digits = number.replace(/\s/g, "");
  return digits ? `${dialCode.code}${digits}` : "";
};

type PhoneInputProps = Omit<ComponentProps<"input">, "type" | "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
  dialCode: DialCodeOption;
  onDialCodeChange: (dialCode: DialCodeOption) => void;
  // Accessible name of the dial-code menu, e.g. "Country code"
  dialCodeLabel: string;
};

// A phone field with a country dial-code menu in front (mobile: components/phone-input)
export function PhoneInput({ value, onValueChange, dialCode, onDialCodeChange, dialCodeLabel, disabled, ...props }: PhoneInputProps) {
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
          <Menu
            label={dialCodeLabel}
            trigger={(p) => (
              <button
                {...p}
                type="button"
                disabled={disabled}
                aria-label={`${dialCodeLabel}: ${dialCode.label} ${dialCode.code}`}
                className="-ml-1.5 flex h-9 items-center gap-1.5 rounded-xl px-1.5 text-sm font-medium text-foreground transition-colors hover:bg-default-soft disabled:pointer-events-none"
              >
                <span aria-hidden className="text-base">
                  {dialCode.flag}
                </span>
                <span className="tabular-nums">{dialCode.code}</span>
                <ChevronDown size={14} className="text-muted" aria-hidden />
              </button>
            )}
            items={DIAL_CODES.map((d) => ({
              key: d.value,
              icon: <span aria-hidden>{d.flag}</span>,
              label: (
                <>
                  {d.label} <span className="text-muted tabular-nums">{d.code}</span>
                </>
              ),
              end: d.value === dialCode.value ? <Check size={16} aria-hidden /> : undefined,
              onSelect: () => onDialCodeChange(d),
            }))}
          />
          {/* A straight hairline between the code and the number (a border on the rounded button curved like a bracket) */}
          <span aria-hidden className="ml-1.5 h-5 w-px bg-separator" />
        </>
      }
    />
  );
}
