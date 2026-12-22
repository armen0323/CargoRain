"use client";

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { PasswordInput, TextField } from "@/components/ui";

interface PasswordFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  autoFocus?: boolean;
  // soft: inside a white card (Change password)
  variant?: "primary" | "soft";
}

// A labelled PasswordInput bound to react-hook-form; errors are i18n keys
export function PasswordField<T extends FieldValues>({ control, name, label, placeholder, autoComplete, autoFocus, variant }: PasswordFieldProps<T>) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField label={label} isRequired error={fieldState.error && t(fieldState.error.message ?? "")}>
          {(p) => <PasswordInput variant={variant} {...p} {...field} autoComplete={autoComplete} placeholder={placeholder} autoFocus={autoFocus} />}
        </TextField>
      )}
    />
  );
}
