"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { useDocumentTitle } from "@/helpers/hooks/useDocumentTitle";

interface AuthPageProps {
  title: ReactNode;
  description?: ReactNode;
  // A badge above the title (forgot password, OTP screens)
  icon?: LucideIcon;
  // Above the title: step counter / progress on multi-step forms
  top?: ReactNode;
  // Under the form: "Don't have an account? Sign up"
  footer?: ReactNode;
  // Wider column for long forms (sign-up), so paired fields fit side by side
  wide?: boolean;
  children: ReactNode;
}

// The auth screens' equivalent of PageContainer + PageHeader: one h1, the
// hint under it, the form, and a footer link. The (auth) layout centers it.
export function AuthPage({ title, description, icon: Icon, top, footer, wide, children }: AuthPageProps) {
  useDocumentTitle(title);
  return (
    <main className={cn("flex w-full flex-col gap-8", wide ? "max-w-xl" : "max-w-md")}>
      {top}
      <header className="flex flex-col gap-2">
        {Icon && (
          <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Icon size={26} aria-hidden />
          </span>
        )}
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {description && <p className="text-base text-muted">{description}</p>}
      </header>
      {children}
      {footer && <p className="text-center text-sm text-muted">{footer}</p>}
    </main>
  );
}

// "Don't have an account? Sign up"-style inline link
export const authLinkClass = "font-semibold text-accent-strong hover:underline";
