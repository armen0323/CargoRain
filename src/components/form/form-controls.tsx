"use client";

import type { ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LocationSelect } from "@/components/cargo";
import { DatePicker, FieldError, RadioGroup, TextField, type RadioOption } from "@/components/ui";

interface BaseProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: ReactNode;
  description?: ReactNode;
  isRequired?: boolean;
  className?: string;
}

// A Date field (pick-up date, free from) as a themed calendar; `min` = today by default
export function FormDateInput<T extends FieldValues>({ control, name, label, description, isRequired, className, min = "today" }: BaseProps<T> & { min?: Date | "today" }) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField label={label} description={description} isRequired={isRequired} className={className} error={fieldState.error && t(fieldState.error.message ?? "")}>
          {(p) => <DatePicker {...p} ref={field.ref} min={min} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />}
        </TextField>
      )}
    />
  );
}

// A place picked with LocationSelect
export function FormLocation<T extends FieldValues>({ control, name, label, description, isRequired, className, placeholder }: BaseProps<T> & { placeholder?: string }) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField label={label} description={description} isRequired={isRequired} className={className} error={fieldState.error && t(fieldState.error.message ?? "")}>
          {(p) => <LocationSelect {...p} allowPickOnMap value={field.value} onChange={(place) => field.onChange(place)} placeholder={placeholder} />}
        </TextField>
      )}
    />
  );
}

// One choice out of a few, as cards (freight type, truck type)
export function FormRadioCards<T extends FieldValues, V extends string>({
  control,
  name,
  label,
  isRequired,
  className,
  options,
  gridClassName,
}: BaseProps<T> & { options: RadioOption<V>[]; gridClassName?: string }) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <fieldset className={className}>
          {label && (
            <legend className="mb-1.5 px-1.5 text-base font-medium text-foreground">
              {label}
              {isRequired && <span className="ml-0.5 text-danger">*</span>}
            </legend>
          )}
          <RadioGroup value={field.value ?? null} onChange={field.onChange} options={options} className={gridClassName} />
          {fieldState.error && <FieldError className="mt-1.5">{t(fieldState.error.message ?? "")}</FieldError>}
        </fieldset>
      )}
    />
  );
}
