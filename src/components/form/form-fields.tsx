"use client";

import type { ComponentProps, ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Input, InputGroup, TextArea, TextField } from "@/components/ui";

// react-hook-form bindings for the kit's fields. Schema messages are i18n keys
// (`auth.emailRequired`), so the error is translated here.
interface BaseProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: ReactNode;
  description?: ReactNode;
  isRequired?: boolean;
  className?: string;
}

type FormInputProps<T extends FieldValues> = BaseProps<T> &
  Omit<ComponentProps<"input">, "name" | "value" | "onChange" | "onBlur" | "className"> & {
    // Adornments switch the control to an InputGroup ("$", "kg", an icon)
    start?: ReactNode;
    end?: ReactNode;
  };

export function FormInput<T extends FieldValues>({ control, name, label, description, isRequired, className, start, end, ...input }: FormInputProps<T>) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField label={label} description={description} isRequired={isRequired} className={className} error={fieldState.error && t(fieldState.error.message ?? "")}>
          {(p) =>
            start || end ? (
              <InputGroup {...p} {...input} {...field} value={field.value ?? ""} start={start} end={end} />
            ) : (
              <Input {...p} {...input} {...field} value={field.value ?? ""} />
            )
          }
        </TextField>
      )}
    />
  );
}

type FormTextAreaProps<T extends FieldValues> = BaseProps<T> & Omit<ComponentProps<"textarea">, "name" | "value" | "onChange" | "onBlur" | "className">;

export function FormTextArea<T extends FieldValues>({ control, name, label, description, isRequired, className, ...textarea }: FormTextAreaProps<T>) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField label={label} description={description} isRequired={isRequired} className={className} error={fieldState.error && t(fieldState.error.message ?? "")}>
          {(p) => <TextArea {...p} {...textarea} {...field} value={field.value ?? ""} />}
        </TextField>
      )}
    />
  );
}
