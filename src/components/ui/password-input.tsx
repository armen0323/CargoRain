"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { InputGroup } from "./input-group";

type PasswordInputProps = Omit<ComponentProps<typeof InputGroup>, "type" | "start" | "end">;

// Password field with a lock icon and a show/hide toggle (mobile: the login /
// sign-up password inputs with the eye icon)
export function PasswordInput(props: PasswordInputProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const label = isVisible ? t("web.hidePassword") : t("web.showPassword");
  return (
    <InputGroup
      {...props}
      type={isVisible ? "text" : "password"}
      start={<Lock size={16} aria-hidden />}
      end={
        <button
          type="button"
          onClick={() => setIsVisible((v) => !v)}
          aria-label={label}
          aria-pressed={isVisible}
          title={label}
          className="flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-default-soft hover:text-foreground"
        >
          {isVisible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
        </button>
      }
    />
  );
}
