"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ButtonLink, ConfirmDialog, Tooltip } from "@/components/ui";
import { useDeleteCargo } from "@/features/my-shipments/hooks/useCargoActions";

// Edit and delete on the company's own load (TruckActionsMenu is the same for a truck).
// Only a load still on the board (active) can be edited or deleted
export function LoadActions({ cargo }: { cargo: MyCargo }) {
  const { t } = useTranslation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const deleteCargo = useDeleteCargo();
  if (cargo.status !== "active") return null;

  return (
    <div className="flex gap-1">
      <Tooltip content={t("common.edit")}>
        <ButtonLink href={`/freight/edit-freight?id=${cargo.id}`} size="xs" variant="ghost" isIconOnly aria-label={t("common.edit")}>
          <Pencil size={16} aria-hidden />
        </ButtonLink>
      </Tooltip>
      <Tooltip content={t("myShipments.deleteLoad")}>
        <Button size="xs" variant="danger-soft" isIconOnly aria-label={t("myShipments.deleteLoad")} onClick={() => setIsConfirmOpen(true)}>
          <Trash2 size={16} aria-hidden />
        </Button>
      </Tooltip>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t("myShipments.deleteLoadTitle")}
        description={t("myShipments.deleteLoadDesc")}
        confirmLabel={t("myShipments.deleteLoad")}
        isDestructive
        isPending={deleteCargo.isPending}
        onConfirm={() => deleteCargo.mutate(cargo.id, { onSuccess: () => setIsConfirmOpen(false) })}
      />
    </div>
  );
}
