"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

type ToastVariant = "default" | "success" | "warning" | "danger";

interface ToastOptions {
  label: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  // ms; 0 keeps it until closed
  duration?: number;
  action?: { label: ReactNode; onClick: () => void };
}

interface ToastItem extends ToastOptions {
  id: number;
}

const ICONS: Record<ToastVariant, ReactNode> = {
  default: <Info size={18} className="text-accent" />,
  success: <CircleCheck size={18} className="text-success" />,
  warning: <TriangleAlert size={18} className="text-warning" />,
  danger: <CircleAlert size={18} className="text-danger" />,
};

const ToastContext = createContext<{ show: (options: ToastOptions) => number; dismiss: (id: number) => void } | null>(null);

let nextId = 1;

// heroui-native toast, as the mobile app uses it: `toast.show({ variant, label, description })`.
// Bottom-right on desktop, above the tab bar on small screens.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (options: ToastOptions) => {
      const id = nextId++;
      setToasts((list) => [...list.slice(-3), { ...options, id }]);
      const duration = options.duration ?? 4000;
      if (duration > 0) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss],
  );
  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--mobile-tabbar-height)+var(--bottom-bar-height,0px)+0.75rem)] z-(--z-toast) flex flex-col items-center gap-2 px-4 lg:right-6 lg:bottom-6 lg:left-auto lg:items-end lg:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.variant === "danger" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-2xl border border-border bg-overlay p-3.5 text-overlay-foreground shadow-popover"
          >
            <span className="pt-0.5">{ICONS[toast.variant ?? "default"]}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-sm font-semibold">{toast.label}</p>
              {toast.description && <p className="text-sm text-muted">{toast.description}</p>}
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismiss(toast.id);
                  }}
                  className="mt-1 self-start text-sm font-semibold text-accent-strong hover:underline"
                >
                  {toast.action.label}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Close"
              className={cn("-m-1 flex size-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-default-soft hover:text-foreground")}
            >
              <X size={14} aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return { toast: context };
};
