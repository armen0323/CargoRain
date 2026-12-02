import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";

type AlertStatus = "default" | "accent" | "success" | "warning" | "danger";

const STATUS: Record<AlertStatus, { title: string; icon: ReactNode }> = {
  default: { title: "text-foreground", icon: <Info className="size-5 text-muted" /> },
  accent: { title: "text-accent-soft-foreground", icon: <Info className="size-5 text-accent" /> },
  success: { title: "text-success-soft-foreground", icon: <CircleCheck className="size-5 text-success" /> },
  warning: { title: "text-warning-soft-foreground", icon: <TriangleAlert className="size-5 text-warning" /> },
  danger: { title: "text-danger-soft-foreground", icon: <CircleAlert className="size-5 text-danger" /> },
};

interface AlertProps {
  status?: AlertStatus;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

// heroui-native Alert (e.g. the "pending approval" banner on Account)
export function Alert({ status = "default", title, description, action, className }: AlertProps) {
  return (
    <div
      role={status === "danger" || status === "warning" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-3xl bg-surface p-3 shadow-surface", className)}
    >
      <span className="pt-0.5">{STATUS[status].icon}</span>
      <div className="flex flex-1 flex-col gap-0.5">
        <p className={cn("text-base font-medium", STATUS[status].title)}>{title}</p>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {action && <div className="self-center">{action}</div>}
    </div>
  );
}
