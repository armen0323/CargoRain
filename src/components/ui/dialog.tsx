"use client";

import { X } from "lucide-react";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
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
  // xl: a two-column form with long labels (filters), a map to choose a place on
  size?: "sm" | "md" | "lg" | "xl";
  // "sheet": a bottom sheet below `sm` (mobile filters / pickers), centered above it
  variant?: "center" | "sheet";
  // Block closing (e.g. while a request runs)
  isDismissable?: boolean;
  className?: string;
}

const SIZES = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-xl", xl: "max-w-3xl" };

// Below `sm`: docked to the bottom edge, full width, top corners rounded, slides up
const SHEET =
  "max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:max-h-[90dvh] max-sm:rounded-b-none max-sm:pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-sm:open:animate-sheet-in";

// Lets DialogFooter add the home-indicator inset only when docked to the screen's bottom
const SheetContext = createContext(false);

// heroui-native Dialog on the native <dialog> element: focus trap, Esc to close,
// backdrop from --backdrop. Content: overlay bg, radius-3xl, p-5.
export function Dialog({ isOpen, onOpenChange, title, description, children, footer, size = "sm", variant = "center", isDismissable = true, className }: DialogProps) {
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
        // Long content scrolls inside the dialog; its header and DialogFooter stay pinned to the edges
        "m-auto max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] overflow-y-auto overscroll-contain rounded-3xl bg-overlay p-5 text-overlay-foreground shadow-overlay",
        "backdrop:backdrop-blur-[2px] open:animate-dialog-in",
        SIZES[size],
        variant === "sheet" && SHEET,
        className,
      )}
    >
      {isOpen && (
        <SheetContext.Provider value={variant === "sheet"}>
          <div className="flex flex-col gap-5">
            {/* Stays at the top while the content scrolls: the title and Close are always in reach */}
            <div className={cn("sticky -top-5 z-10 -mx-5 -mt-5 bg-overlay px-5 pt-5", description ? "-mb-1.5 pb-1.5" : "-mb-3 pb-3")}>
              {variant === "sheet" && <span aria-hidden className="mx-auto -mt-2 mb-3 block h-1 w-10 rounded-full bg-muted/40 sm:hidden" />}
              <div className="flex items-start gap-3">
                <h2 className="flex-1 text-lg font-medium text-foreground">{title}</h2>
                {isDismissable && (
                  <Button variant="ghost" size="xs" isIconOnly aria-label={t("common.close")} onClick={() => onOpenChange(false)} className="-mt-1 -mr-1">
                    <X className="size-4" />
                  </Button>
                )}
              </div>
            </div>
            {description && <p className="-mt-3.5 text-base text-muted">{description}</p>}
            {children}
            {footer && <DialogFooter>{footer}</DialogFooter>}
          </div>
        </SheetContext.Provider>
      )}
    </dialog>
  );
}

// A dialog's action row. Pinned to the bottom while the content scrolls, so
// Save / Apply stay in reach in a long form; stacked full width in a mobile sheet
export function DialogFooter({ className, children }: { className?: string; children: ReactNode }) {
  const isSheet = useContext(SheetContext);
  return (
    <div
      className={cn(
        "sticky -bottom-5 -mx-5 -mb-5 flex flex-col-reverse gap-3 bg-overlay px-5 py-4 sm:flex-row sm:justify-end",
        isSheet &&
          "max-sm:-bottom-[calc(1.25rem+env(safe-area-inset-bottom))] max-sm:-mb-[calc(1.25rem+env(safe-area-inset-bottom))] max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: ReactNode;
  // Defaults to "Cancel"; override when "Cancel" is the confirm action itself
  cancelLabel?: ReactNode;
  onConfirm: () => void;
  isPending?: boolean;
  isDestructive?: boolean;
}

// Every cancel / delete / block asks first (load-board components/confirm-dialog.tsx)
export function ConfirmDialog({ isOpen, onOpenChange, title, description, confirmLabel, cancelLabel, onConfirm, isPending, isDestructive }: ConfirmDialogProps) {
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
            {cancelLabel ?? t("common.cancel")}
          </Button>
          <Button variant={isDestructive ? "danger" : "primary"} size="sm" isLoading={isPending} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
