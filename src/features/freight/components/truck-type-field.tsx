"use client";

import { Info } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Dialog, DialogFooter, FieldError, RadioGroup } from "@/components/ui";
import { truckTypeGroups, type TruckType } from "@/consts";
import { TRUCK_INFO } from "@/features/freight/truck-info";
import { formatNumber, getTruckTypeLabel } from "@/helpers/utils/cargo-format";
import { TRUCK_ICONS } from "./cargo-options";

interface TruckTypeFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
}

// The 18 truck types in their groups, one choice across all of them. The info button on
// a type opens what it is for (mobile: add-freight/truck-step.tsx)
export function TruckTypeField<T extends FieldValues>({ control, name, label }: TruckTypeFieldProps<T>) {
  const { t } = useTranslation();
  const id = useId();
  const [infoType, setInfoType] = useState<TruckType | null>(null);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <fieldset className="flex min-w-0 flex-col gap-5">
          <legend className={label ? "mb-3 px-1.5 text-base font-medium text-foreground" : "sr-only"}>
            {label ?? t("load.truckType")}
            <span className="ml-0.5 text-danger">*</span>
          </legend>
          {truckTypeGroups.map((group) => (
            <div key={group.key} className="flex flex-col gap-2">
              <h3 className="px-1.5 text-sm font-medium text-muted">{t(group.label)}</h3>
              <RadioGroup<TruckType>
                // One name for every group: the arrow keys go through all the types
                name={id}
                aria-label={t(group.label)}
                value={field.value ?? null}
                onChange={field.onChange}
                className="sm:grid-cols-2"
                options={group.types.map((type) => {
                  const Icon = TRUCK_ICONS[type.value];
                  const typeLabel = t(type.label);
                  return {
                    value: type.value,
                    label: typeLabel,
                    icon: <Icon size={20} />,
                    action: (
                      <Button variant="ghost" size="xs" isIconOnly aria-label={t("load.truckInfo.open", { name: typeLabel })} onClick={() => setInfoType(type.value)}>
                        <Info size={18} className="text-muted" aria-hidden />
                      </Button>
                    ),
                  };
                })}
              />
            </div>
          ))}
          {fieldState.error && <FieldError>{t(fieldState.error.message ?? "")}</FieldError>}
          <TruckInfoDialog
            type={infoType}
            onClose={() => setInfoType(null)}
            onChoose={(type) => {
              field.onChange(type);
              setInfoType(null);
            }}
          />
        </fieldset>
      )}
    />
  );
}

// What a truck type is for: a photo, when to take it and when not, its usual sizes
function TruckInfoDialog({ type, onClose, onChoose }: { type: TruckType | null; onClose: () => void; onChoose: (type: TruckType) => void }) {
  const { t } = useTranslation();
  return (
    <Dialog isOpen={type != null} onOpenChange={(open) => !open && onClose()} size="lg" variant="sheet" title={type && getTruckTypeLabel(type, t)}>
      {type && <TruckInfoContent type={type} onChoose={() => onChoose(type)} />}
    </Dialog>
  );
}

function TruckInfoContent({ type, onChoose }: { type: TruckType; onChoose: () => void }) {
  const { t, i18n } = useTranslation();
  const info = TRUCK_INFO[type];
  const text = `load.truckInfo.types.${info.key}`;

  const range = (value?: readonly [number, number], unit?: string) => {
    if (!value) return undefined;
    const [min, max] = value.map((n) => formatNumber(n, i18n.language));
    return [min === max ? min : `${min}–${max}`, unit].filter(Boolean).join(" ");
  };
  const specs = [
    { key: "payload", value: range(info.payloadKg, t("common.kg")) },
    { key: "volume", value: range(info.volumeM3, `${t("common.meter")}³`) },
    { key: "length", value: range(info.lengthM, t("common.meter")) },
    { key: "pallets", value: range(info.pallets) },
    { key: "cars", value: range(info.cars) },
    { key: "loading", value: info.loading.map((way) => t(`load.truckInfo.loadingWays.${way}`)).join(", ") },
  ].filter((spec) => !!spec.value);

  return (
    <>
      <figure className="flex flex-col gap-1.5">
        <div className="relative aspect-[1.9] overflow-hidden rounded-2xl bg-default">
          <Image src={info.photo} alt={getTruckTypeLabel(type, t)} fill sizes="(min-width: 640px) 36rem, 100vw" className="object-cover" />
        </div>
        {/* Most of the licences ask for the author, the licence and a link beside the photo */}
        <figcaption className="text-right text-xs text-muted">
          <a href={info.credit.url} target="_blank" rel="noopener noreferrer" className="hover:text-foreground hover:underline">
            {t("load.truckInfo.photo", { ...info.credit, interpolation: { escapeValue: false } })}
          </a>
        </figcaption>
      </figure>
      <p className="text-base leading-relaxed text-foreground">{t(`${text}.overview`)}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["goodFor", "insteadIf"] as const).map((key) => (
          <div key={key} className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold text-foreground">{t(`load.truckInfo.${key}`)}</h3>
            <p className="text-sm leading-relaxed text-muted">{t(`${text}.${key}`)}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-foreground">{t("load.truckInfo.specs")}</h3>
        <dl className="divide-y divide-separator rounded-2xl bg-surface-secondary px-4">
          {specs.map((spec) => (
            <div key={spec.key} className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <dt className="text-muted">{t(`load.truckInfo.${spec.key}`)}</dt>
              <dd className="text-right font-medium text-foreground tabular-nums">{spec.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted">{t("load.truckInfo.note")}</p>
      </div>
      <DialogFooter>
        <Button onClick={onChoose}>{t("load.truckInfo.choose")}</Button>
      </DialogFooter>
    </>
  );
}
