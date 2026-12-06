"use client";

import { Box, Boxes, Container, Fuel, Layers, Mountain, Snowflake, Thermometer, Truck, Van, type LucideIcon } from "lucide-react";
import type { TFunction } from "i18next";
import type { RadioOption } from "@/components/ui";
import { loadTypes, truckTypes, type ShipmentType, type TruckType } from "@/consts";

// Icons for the truck-type and freight-type cards (mobile: truck-step TRUCK_ICONS,
// cargo-step SHIPMENT_ICONS), as lucide equivalents
const TRUCK_ICONS: Record<TruckType, LucideIcon> = {
  Dump: Mountain,
  Van: Van,
  "Box Truck": Box,
  Refrigerated: Snowflake,
  Flatbed: Layers,
  Tanker: Fuel,
  Isoterm: Thermometer,
};

const SHIPMENT_ICONS: Record<ShipmentType, LucideIcon> = { FTL: Container, LTL: Boxes };

export const truckTypeOptions = (t: TFunction): RadioOption<TruckType>[] =>
  truckTypes.map((o) => {
    const Icon = TRUCK_ICONS[o.value as TruckType] ?? Truck;
    return { value: o.value as TruckType, label: t(o.label), icon: <Icon size={20} /> };
  });

// `descriptionKey`: load.shipmentTypeDesc (a load) or truck.capacityTypeDesc (free space on a truck)
export const shipmentTypeOptions = (t: TFunction, descriptionKey: "load.shipmentTypeDesc" | "truck.capacityTypeDesc"): RadioOption<ShipmentType>[] =>
  loadTypes.map((o) => {
    const Icon = SHIPMENT_ICONS[o.value as ShipmentType];
    return { value: o.value as ShipmentType, label: t(o.label), description: t(`${descriptionKey}.${o.value}`), icon: <Icon size={20} /> };
  });

// Truck types: a 2–3 column grid of compact cards
export const truckGrid = "grid-cols-2 sm:grid-cols-3";
