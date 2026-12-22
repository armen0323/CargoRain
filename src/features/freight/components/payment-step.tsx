"use client";

import { Banknote, CalendarClock, CreditCard, HandCoins, Landmark, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormInput } from "@/components/form/form-fields";
import { Description, FieldError, InputGroup, RadioGroup, Switch, TextField } from "@/components/ui";
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS, PRICE_CURRENCY_SYMBOL, type PaymentMethod } from "@/consts";
import { formatPrice } from "@/helpers/utils/cargo-format";
import { isFullPrepayment, type PaymentFormValues } from "@/schema/payment.schema";

const METHOD_ICONS: Record<PaymentMethod, LucideIcon> = { bank_transfer: Landmark, cash: Banknote, card: CreditCard };

interface PaymentStepProps {
  kind: "load" | "truck";
  // Under the price, instead of "Optional…" (an offer needs a price)
  priceHint?: string;
  isPriceRequired?: boolean;
  // Under the payment types while none is chosen (they are optional in an offer)
  methodHint?: string;
}

// The price, the payment type, then the terms: a prepayment with its percent, and how many
// banking days later the rest is paid. Shared by the load, truck and offer forms; works in any
// form with `payment` and `price` fields (mobile: add-freight/payment-step.tsx)
export function PaymentStep({ kind, priceHint, isPriceRequired, methodHint }: PaymentStepProps) {
  const { t, i18n } = useTranslation();
  const {
    control,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext<{ payment: PaymentFormValues; price: string }>();
  const payment = useWatch({ control, name: "payment" });
  const price = Number((useWatch({ control, name: "price" }) ?? "").replace(",", "."));
  // Only a field switched on here takes the focus, not one already filled
  const [justOpened, setJustOpened] = useState<string | null>(null);
  const methodError = errors.payment?.method?.message;

  const update = (patch: Partial<PaymentFormValues>) =>
    // Errors already on screen follow the change; new ones wait for Continue
    setValue("payment", { ...payment, ...patch }, { shouldDirty: true, shouldValidate: !!errors.payment });

  const toggle = (name: "prepayment" | "bankingDays", isOn: boolean) => {
    setJustOpened(isOn ? name : null);
    update({ [name]: isOn ? "" : undefined });
  };

  const percent = Number(payment.prepayment);
  const prepaid = price > 0 && percent >= 1 && percent <= 100 ? (price * percent) / 100 : null;

  return (
    <>
      <FormInput
        control={control}
        name="price"
        label={t(`${kind}.price`)}
        description={priceHint ?? t(`${kind}.priceHint`)}
        isRequired={isPriceRequired}
        placeholder="0"
        inputMode="decimal"
        start={PRICE_CURRENCY_SYMBOL}
        className="sm:max-w-sm"
      />
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1.5 px-1.5 text-base font-medium text-foreground">
          {t("load.paymentTerms.methodTitle")}
          {!methodHint && <span className="ml-0.5 text-danger">*</span>}
        </legend>
        <RadioGroup<PaymentMethod>
          aria-label={t("load.paymentTerms.methodTitle")}
          className="sm:grid-cols-1 xl:grid-cols-3"
          value={payment.method ?? null}
          onChange={(method) => update({ method })}
          options={PAYMENT_METHODS.map((method) => {
            const Icon = METHOD_ICONS[method];
            return { value: method, label: t(PAYMENT_METHOD_LABELS[method]), icon: <Icon size={20} /> };
          })}
        />
        {methodError ? <FieldError>{t(methodError)}</FieldError> : methodHint && !payment.method && <Description>{methodHint}</Description>}
      </fieldset>
      <section className="flex flex-col gap-2">
        <h3 className="px-1.5 text-base font-medium text-foreground">{t("load.paymentTerms.termsTitle")}</h3>
        <div className="divide-y divide-separator rounded-3xl bg-surface-secondary">
          <TermRow
            icon={HandCoins}
            label={t("load.paymentTerms.prepayment")}
            description={t("load.paymentTerms.prepaymentDesc")}
            isOn={payment.prepayment != null}
            onChange={(isOn) => toggle("prepayment", isOn)}
          >
            <AmountField
              label={t("load.paymentTerms.prepayment")}
              unit={prepaid != null ? `% = ${formatPrice(prepaid, i18n.language)}` : "%"}
              value={payment.prepayment ?? ""}
              onChange={(prepayment) => update({ prepayment })}
              onBlur={() => trigger("payment.prepayment")}
              error={errors.payment?.prepayment?.message}
              autoFocus={justOpened === "prepayment"}
            />
          </TermRow>
          {/* All prepaid: nothing is left to pay later */}
          {!isFullPrepayment(payment) && (
            <TermRow
              icon={CalendarClock}
              label={t("load.paymentTerms.deferred")}
              description={t("load.paymentTerms.deferredDesc")}
              isOn={payment.bankingDays != null}
              onChange={(isOn) => toggle("bankingDays", isOn)}
            >
              <AmountField
                label={t("load.paymentTerms.deferred")}
                unit={t("load.paymentTerms.daysUnit")}
                value={payment.bankingDays ?? ""}
                onChange={(bankingDays) => update({ bankingDays })}
                onBlur={() => trigger("payment.bankingDays")}
                error={errors.payment?.bankingDays?.message}
                autoFocus={justOpened === "bankingDays"}
              />
            </TermRow>
          )}
        </div>
      </section>
    </>
  );
}

interface TermRowProps {
  icon: LucideIcon;
  label: string;
  description: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  // The number field, shown while on
  children: ReactNode;
}

function TermRow({ icon: Icon, label, description, isOn, onChange, children }: TermRowProps) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Icon size={20} className="shrink-0 text-muted" aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-base font-medium text-foreground">{label}</span>
          <span className="text-sm text-muted">{description}</span>
        </span>
        <span className="sm:hidden">
          <Switch checked={isOn} onCheckedChange={onChange} aria-label={label} />
        </span>
      </div>
      {isOn && <div className="animate-popover-in sm:w-56">{children}</div>}
      <span className="max-sm:hidden">
        <Switch checked={isOn} onCheckedChange={onChange} aria-label={label} />
      </span>
    </div>
  );
}

interface AmountFieldProps {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  autoFocus?: boolean;
}

// A whole number with its unit inside ("%", "banking days")
function AmountField({ label, unit, value, onChange, onBlur, error, autoFocus }: AmountFieldProps) {
  const { t } = useTranslation();
  return (
    <TextField error={error && t(error)}>
      {(p) => (
        <InputGroup
          {...p}
          aria-label={label}
          inputMode="numeric"
          placeholder="0"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
          onBlur={onBlur}
          end={<span className="whitespace-nowrap">{unit}</span>}
        />
      )}
    </TextField>
  );
}
