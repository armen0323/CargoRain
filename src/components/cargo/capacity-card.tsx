import { Card } from "@/components/ui/surface";
import { cn } from "@/helpers/utils/cn";
import { TruckDrawing } from "./truck-drawing";

interface Amount {
  value: string;
  unit: string;
  label: string;
}

interface CapacityCardProps {
  weight: Amount;
  volume: Amount;
  truckType: string;
  // The drawing under the numbers at any width (a side column); else beside them from md
  isStacked?: boolean;
  className?: string;
}

function AmountValue({ value, unit, label }: Amount) {
  return (
    <div className="flex flex-col">
      <dt className="order-last text-xs text-muted">{label}</dt>
      <dd className="text-xl font-bold whitespace-nowrap text-foreground tabular-nums tall:2xl:text-2xl">
        {value} <span className="text-sm font-semibold">{unit}</span>
      </dd>
    </div>
  );
}

// How much a truck can still take, beside a drawing of it
export function CapacityCard({ weight, volume, truckType, isStacked, className }: CapacityCardProps) {
  return (
    <Card
      className={cn(
        "flex min-w-0 flex-col gap-3.5 border border-border/60",
        !isStacked && "md:flex-row md:items-center md:justify-between md:gap-5 md:px-4.5 md:py-3 tall:2xl:px-6",
        className,
      )}
    >
      <dl className={cn("flex shrink-0 gap-7", !isStacked && "md:flex-col md:gap-1.5 tall:2xl:gap-3.5")}>
        <AmountValue {...weight} />
        <AmountValue {...volume} />
      </dl>
      <div className={cn("w-full self-center", isStacked ? "max-w-60" : "max-w-72 md:max-w-45 md:min-w-0 tall:2xl:max-w-75")}>
        <TruckDrawing type={truckType} />
      </div>
    </Card>
  );
}
