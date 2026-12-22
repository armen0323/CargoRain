"use client";

import {
  Boxes,
  Car,
  Construction,
  Container,
  Fuel,
  Layers,
  Mountain,
  MoveHorizontal,
  PackageOpen,
  PanelsTopLeft,
  PawPrint,
  Snowflake,
  Thermometer,
  ThermometerSnowflake,
  TreePine,
  Truck,
  Van,
  Warehouse,
  Weight,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { TFunction } from "i18next";
import type { RadioOption } from "@/components/ui";
import { loadTypes, type ShipmentType, type TruckType } from "@/consts";

// Icons for the truck-type and freight-type cards (mobile: truck-step TRUCK_ICONS,
// cargo-step SHIPMENT_ICONS), as lucide equivalents
export const TRUCK_ICONS: Record<TruckType, LucideIcon> = {
  Dump: Mountain,
  Van: Warehouse,
  "Box Truck": PanelsTopLeft,
  Refrigerated: Snowflake,
  Flatbed: Layers,
  Tanker: Fuel,
  Isoterm: Thermometer,
  "All Metal": Van,
  Container: Container,
  "Multi Temp": ThermometerSnowflake,
  "Open Top": PackageOpen,
  Lowboy: Weight,
  Extendable: MoveHorizontal,
  "Car Carrier": Car,
  Grain: Wheat,
  Livestock: PawPrint,
  Timber: TreePine,
  Crane: Construction,
};

const SHIPMENT_ICONS: Record<ShipmentType, LucideIcon> = { FTL: Truck, LTL: Boxes };

// `descriptionKey`: load.shipmentTypeDesc (a load) or truck.capacityTypeDesc (free space on a truck)
export const shipmentTypeOptions = (t: TFunction, descriptionKey: "load.shipmentTypeDesc" | "truck.capacityTypeDesc"): RadioOption<ShipmentType>[] =>
  loadTypes.map((o) => {
    const Icon = SHIPMENT_ICONS[o.value as ShipmentType];
    return { value: o.value as ShipmentType, label: t(o.label), description: t(`${descriptionKey}.${o.value}`), icon: <Icon size={20} /> };
  });
