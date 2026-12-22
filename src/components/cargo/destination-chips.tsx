"use client";

import { Flag } from "lucide-react";
import { Chip } from "@/components/ui/chip";

interface DestinationChipsProps {
  label: string;
  items: { name: string; distance?: string }[];
  // Index of the destination on the map
  value: number;
  onChange: (index: number) => void;
}

// Where a truck can go, on a tinted Surface: picking one shows its route. Phones scroll the row
// sideways, wider screens wrap it
export function DestinationChips({ label, items, value, onChange }: DestinationChipsProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none] md:flex-wrap">
      {items.map(({ name, distance }, index) => {
        const isOn = index === value;
        return (
          <Chip key={`${name}-${index}`} size="choice" variant="surface" color={isOn ? "inverse" : "default"} aria-pressed={isOn} onClick={() => onChange(index)}>
            <Flag size={16} aria-hidden />
            <span className="font-semibold">{name}</span>
            {distance && <span className="font-normal tabular-nums opacity-80">{distance}</span>}
          </Chip>
        );
      })}
    </div>
  );
}
