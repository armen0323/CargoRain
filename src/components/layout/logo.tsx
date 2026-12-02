import Image from "next/image";
import { cn } from "@/helpers/utils/cn";

// The app icon mark (load-board assets/images/icon.png) + wordmark
export function Logo({ showWordmark = true, className }: { showWordmark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image src="/brand-mark.png" alt="" width={32} height={32} className="rounded-lg" priority />
      {showWordmark && <span className="text-lg font-bold tracking-tight text-foreground">CargoRain</span>}
    </span>
  );
}
