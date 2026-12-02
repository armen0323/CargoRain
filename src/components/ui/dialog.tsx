"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/helpers/utils/cn";
import { Button } from "./button";

interface DialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  // Wider dialogs for forms on desktop
  size?: "sm" | "md" | "lg";
  // Block closing (e.g. while a request runs)
  isDismissable?: boolean;
  className?: string;
}

const SIZES = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-xl" };

// heroui-native Dialog on the native <dialog> element: focus trap, Esc to close,
// backdrop from --backdrop. Content: overlay bg, radius-3xl, p-5.
export function Dialog({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "sm",
  isDismissable = true,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (isDismissable) onOpenChange(false);
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself
        if (event.target === ref.current && isDismissable) onOpenChange(false);
      }}
      className={cn(
        "m-auto w-[calc(100%-2.5rem)] rounded-3xl bg-overlay p-5 text-overlay-foreground shadow-overlay",
        "backdrop:backdrop-blur-[2px] open:animate-dialog-in",
        SIZES[size],
        className,
      )}
    >
      {isOpen && (
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <h2 className="text-lg font-medium text-foreground">{title}</h2>
              {description && <p className="text-base text-muted">{description}</p>}
            </div>
            {isDismissable && (
              <Button variant="ghost" size="sm" isIconOnly aria-label={t("common.close")} onClick={() => onOpenChange(false)} className="-mt-1 -mr-1 size-8 h-8">
                <X className="size-4" />
              </Button>
            )}
          </div>
          {children}
          {footer && <div className="flex justify-end gap-3">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: ReactNode;
  onConfirm: () => void;
  isPending?: boolean;
  isDestructive?: boolean;
}

// Every cancel / delete / block asks first (load-board components/confirm-dialog.tsx)
export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  isPending,
  isDestructive,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      isDismissable={!isPending}
      footer={
        <>
          <Button variant="ghost" size="sm" disabled={isPending} onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant={isDestructive ? "danger" : "primary"} size="sm" isLoading={isPending} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
