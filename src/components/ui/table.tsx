import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/helpers/utils/cn";
import { Skeleton } from "./skeleton";

// Web only: dense rows for desktop lists (My Shipments, Team, Favorites).
// Plain <table> parts so columns stay readable; below `md` use the cards.
export function Table({ className, children, ...props }: ComponentProps<"table">) {
  return (
    <div className="relative overflow-x-auto rounded-3xl border border-border/60 bg-surface shadow-surface">
      <table className={cn("w-full border-collapse text-left text-sm", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={cn("bg-surface-secondary/60", className)} {...props} />;
}

export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody {...props} />;
}

// `interactive` adds the hover tint for rows that open something
export function TableRow({ className, interactive, ...props }: ComponentProps<"tr"> & { interactive?: boolean }) {
  return (
    <tr
      className={cn(
        "border-t border-border/60 first:border-t-0",
        interactive && "relative cursor-pointer transition-colors duration-(--duration-fast) hover:bg-surface-hover",
        className,
      )}
      {...props}
    />
  );
}

export function TableHead({ className, align, ...props }: Omit<ComponentProps<"th">, "align"> & { align?: "start" | "end" }) {
  return <th scope="col" className={cn("h-11 px-4 text-xs font-medium whitespace-nowrap text-muted", align === "end" && "text-right", className)} {...props} />;
}

export function TableCell({ className, align, ...props }: Omit<ComponentProps<"td">, "align"> & { align?: "start" | "end" }) {
  return <td className={cn("h-14 px-4 align-middle whitespace-nowrap text-foreground", align === "end" && "text-right", className)} {...props} />;
}

// Loading rows that keep the table's height while data comes in
export function TableSkeletonRows({ rows = 5, columns }: { rows?: number; columns: number }) {
  return Array.from({ length: rows }, (_, r) => (
    <TableRow key={r}>
      {Array.from({ length: columns }, (_, c) => (
        <TableCell key={c}>
          <Skeleton className={cn("h-3.5", c === 0 ? "w-40" : "w-20")} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

// A single full-width row for "no results" inside a table
export function TableEmptyRow({ columns, children }: { columns: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={columns} className="px-4 py-10 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  );
}
