"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CargoStatusChip } from "@/components/cargo";
import {
  ButtonLink,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeletonRows,
  Tooltip,
} from "@/components/ui";
import { useDeleteCargo } from "@/features/my-shipments/hooks/useCargoActions";
import useMyCargosPage, { MY_CARGOS_PAGE_SIZE } from "@/features/my-shipments/hooks/useMyCargosPage";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { formatNumber, formatPlaceName, formatPrice, formatShortDate, getCargoLocations, getTruckTypeLabel, parsePrice } from "@/helpers/utils/cargo-format";

const COLUMNS = 8;

// The company's posted loads (mobile: my-shipments/my-loads-list.tsx with
// MyLoadCard). A table on the web: rows are compared, not browsed. Only a load
// still on the board (active) can be edited or deleted.
export function MyLoadsTable() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const locale = i18n.language;
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<MyCargo | null>(null);
  const { data, error, isPending, isError, isPlaceholderData, refetch, isRefetching } = useMyCargosPage(page);
  const deleteCargo = useDeleteCargo();
  const cargos = data?.data ?? [];
  const pagination = data?.pagination;

  if (isError && !data) {
    return <ErrorState title={t("myShipments.loadFailed")} description={getApiErrorMessage(error, t)} onRetry={() => refetch()} isRetrying={isRefetching} />;
  }
  if (!isPending && !cargos.length && page === 1) {
    return (
      <EmptyState
        title={t("myShipments.emptyTitle")}
        description={t("myShipments.emptyDesc")}
        action={
          <ButtonLink href="/freight/add-freight" variant="secondary">
            <Plus size={18} aria-hidden /> {t("myShipments.postLoad")}
          </ButtonLink>
        }
      />
    );
  }

  const from = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const to = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <div className="flex flex-col gap-4">
      <Table aria-busy={isPending || isPlaceholderData} className={isPlaceholderData ? "opacity-70" : undefined}>
        <TableHeader>
          <TableRow>
            <TableHead>{t("load.route")}</TableHead>
            <TableHead>{t("load.pickUpDate")}</TableHead>
            <TableHead>{t("load.truckType")}</TableHead>
            <TableHead align="end">{t("load.weight")}</TableHead>
            <TableHead align="end">{t("load.volume")}</TableHead>
            <TableHead align="end">{t("load.price")}</TableHead>
            <TableHead>{t("myShipments.status")}</TableHead>
            <TableHead align="end">
              <span className="sr-only">{t("web.actions")}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isPending ? (
            <TableSkeletonRows rows={MY_CARGOS_PAGE_SIZE} columns={COLUMNS} />
          ) : (
            cargos.map((cargo) => {
              const { pickUp, delivery } = getCargoLocations(cargo);
              const price = parsePrice(cargo.price);
              const isEditable = cargo.status === "active";
              return (
                <TableRow key={cargo.id} interactive onClick={() => router.push(`/freight/${cargo.id}`)} className="cursor-pointer">
                  <TableCell>
                    <Link href={`/freight/${cargo.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-foreground hover:underline">
                      {formatPlaceName(pickUp)} → {formatPlaceName(delivery)}
                    </Link>
                  </TableCell>
                  <TableCell className="tabular-nums">{formatShortDate(cargo.pickUpDate, locale)}</TableCell>
                  <TableCell>{getTruckTypeLabel(cargo.truckType, t)}</TableCell>
                  <TableCell align="end" className="tabular-nums">
                    {formatNumber(cargo.weight, locale)} {t("common.kg")}
                  </TableCell>
                  <TableCell align="end" className="tabular-nums">
                    {formatNumber(cargo.volume, locale)} {t("common.meter")}³
                  </TableCell>
                  <TableCell align="end" className="font-medium tabular-nums">
                    {price != null ? formatPrice(price, locale) : <span className="text-muted">{t("load.negotiable")}</span>}
                  </TableCell>
                  <TableCell>
                    <CargoStatusChip status={cargo.status} />
                  </TableCell>
                  <TableCell align="end" onClick={(e) => e.stopPropagation()}>
                    {isEditable && (
                      <div className="flex justify-end gap-1">
                        <Tooltip content={t("common.edit")}>
                          <ButtonLink href={`/freight/edit-freight?id=${cargo.id}`} size="xs" variant="ghost" isIconOnly aria-label={t("common.edit")}>
                            <Pencil size={16} aria-hidden />
                          </ButtonLink>
                        </Tooltip>
                        <Tooltip content={t("myShipments.deleteLoad")}>
                          <Button size="xs" variant="danger-soft" isIconOnly aria-label={t("myShipments.deleteLoad")} onClick={() => setDeleting(cargo)}>
                            <Trash2 size={16} aria-hidden />
                          </Button>
                        </Tooltip>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      {pagination && pagination.totalPages > 1 && (
        <Pagination
          page={page}
          pageCount={pagination.totalPages}
          onPageChange={setPage}
          summary={t("web.rangeOf", { from, to, total: pagination.total })}
          labels={{ previous: t("web.previousPage"), next: t("web.nextPage") }}
        />
      )}
      <ConfirmDialog
        isOpen={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("myShipments.deleteLoadTitle")}
        description={t("myShipments.deleteLoadDesc")}
        confirmLabel={t("myShipments.deleteLoad")}
        isDestructive
        isPending={deleteCargo.isPending}
        onConfirm={() => deleting && deleteCargo.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </div>
  );
}
