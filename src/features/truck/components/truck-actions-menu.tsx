"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ButtonLink, ConfirmDialog, Tooltip } from "@/components/ui";
import { useDeleteTruck } from "@/features/truck/hooks/useTruckActions";

// Edit and delete on the company's own truck card (My Shipments → Trucks)
export function TruckActionsMenu({ truck }: { truck: Truck }) {
  const { t } = useTranslation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const deleteTruck = useDeleteTruck();

  return (
    <div className="flex gap-1">
      <Tooltip content={t("truck.editTruck")}>
        <ButtonLink href={`/truck/edit-truck?id=${truck.id}`} size="xs" variant="ghost" isIconOnly aria-label={t("truck.editTruck")}>
          <Pencil size={16} aria-hidden />
        </ButtonLink>
      </Tooltip>
      <Tooltip content={t("truck.deleteTruck")}>
        <Button size="xs" variant="danger-soft" isIconOnly aria-label={t("truck.deleteTruck")} onClick={() => setIsConfirmOpen(true)}>
          <Trash2 size={16} aria-hidden />
        </Button>
      </Tooltip>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t("truck.deleteTruckTitle")}
        description={t("truck.deleteTruckDesc")}
        confirmLabel={t("truck.deleteTruck")}
        isDestructive
        isPending={deleteTruck.isPending}
        onConfirm={() => deleteTruck.mutate(truck.id, { onSuccess: () => setIsConfirmOpen(false) })}
      />
    </div>
  );
}
