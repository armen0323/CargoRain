"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Button, Card, CardTitle, Chip, ConfirmDialog } from "@/components/ui";
import { useCancelCompanyChange } from "@/features/account/hooks/useCompanyChangeRequest";
import { formatShortDate } from "@/helpers/utils/cargo-format";

const statusColor: Record<CompanyChangeStatus, "default" | "accent" | "warning"> = {
  NEW: "default",
  IN_REVIEW: "accent",
  WAITING_FOR_USER: "warning",
};

const fieldLabelKey: Record<CompanyChangeField, string> = {
  NAME: "auth.companyName",
  REGISTRATION_NUMBER: "auth.registrationNumber",
  COUNTRY: "auth.country",
};

// The open change request: what was asked, where it stands, and a way to
// withdraw it (mobile: features/account/components/company-change/request-status)
export function ChangeRequestStatus({ request }: { request: CompanyChangeRequest }) {
  const { t, i18n } = useTranslation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutate: cancelRequest, isPending } = useCancelCompanyChange();

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <CardTitle as="h2">{t("account.changeRequest")}</CardTitle>
          <p className="text-sm text-muted">{t("account.changeRequestMeta", { ticket: request.ticketNumber, date: formatShortDate(request.createdAt, i18n.language) })}</p>
        </div>
        <Chip size="sm" variant="soft" color={statusColor[request.status]}>
          {t(`account.changeStatus.${request.status}`)}
        </Chip>
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {request.changes.map((change) => (
          <div key={change.field} className="flex flex-col gap-0.5">
            <dt className="text-xs font-medium text-muted">{t(fieldLabelKey[change.field])}</dt>
            <dd className="text-sm text-foreground">
              {change.currentValue && <span className="text-muted line-through">{change.currentValue}</span>}
              {change.currentValue && " → "}
              <span className="font-medium">{change.requestedValue}</span>
            </dd>
          </div>
        ))}
      </dl>
      {request.status === "WAITING_FOR_USER" && (
        <Alert status="warning" title={t("account.changeQuestionTitle")} description={request.question || t("account.changeQuestionCheckEmail")} />
      )}
      <Button variant="danger-soft" size="sm" className="self-start" onClick={() => setIsConfirmOpen(true)}>
        {t("account.cancelChangeRequest")}
      </Button>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onOpenChange={(open) => !isPending && setIsConfirmOpen(open)}
        title={t("account.cancelChangeRequestTitle")}
        description={t("account.cancelChangeRequestDesc")}
        confirmLabel={t("account.cancelChangeRequestConfirm")}
        cancelLabel={t("account.keepChangeRequest")}
        isDestructive
        isPending={isPending}
        onConfirm={() => cancelRequest(undefined, { onSettled: () => setIsConfirmOpen(false) })}
      />
    </Card>
  );
}
