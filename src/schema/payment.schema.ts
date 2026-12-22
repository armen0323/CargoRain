import { z } from "zod";
import { PAYMENT_METHODS } from "../consts";

export const MAX_BANKING_DAYS = 90;

// A whole number typed as text, from 1 to max
const isWholeNumber = (value: string, max: number) => /^\d+$/.test(value.trim()) && +value >= 1 && +value <= max;

// The payment step of the load and truck forms (the price is its own field).
// prepayment and bankingDays are switches with a value: undefined = off,
// "" = on but not typed yet. Messages are i18n keys
const paymentFields = z.object({
  method: z.enum(PAYMENT_METHODS).optional(),
  prepayment: z.string().optional(), // % of the price
  bankingDays: z.string().optional(), // off = paid right after unloading
});

const checkPayment = (isMethodRequired: (values: z.output<typeof paymentFields>) => boolean) => (values: z.output<typeof paymentFields>, ctx: z.RefinementCtx) => {
  const issue = (path: PropertyKey[], message: string) => ctx.addIssue({ code: "custom", path, message });

  if (!values.method && isMethodRequired(values)) issue(["method"], "load.paymentTerms.required");
  if (values.prepayment != null && !isWholeNumber(values.prepayment, 100)) issue(["prepayment"], "load.paymentTerms.prepaymentInvalid");
  if (values.bankingDays != null && !isFullPrepayment(values) && !isWholeNumber(values.bankingDays, MAX_BANKING_DAYS)) issue(["bankingDays"], "load.paymentTerms.daysInvalid");
};

export const paymentSchema = paymentFields.superRefine(checkPayment(() => true));

// In an offer the payment can be left out; terms alone (a prepayment or days
// without a method) can't be sent, so those still ask for the method
export const offerPaymentSchema = paymentFields.superRefine(checkPayment((values) => values.prepayment != null || values.bankingDays != null));

export type PaymentFormValues = z.input<typeof paymentSchema>;

// All paid before the trip: nothing is left to pay later
export const isFullPrepayment = (values: { prepayment?: string }) => Number(values.prepayment) === 100;

export const emptyPaymentFormValues: PaymentFormValues = {
  method: undefined,
  prepayment: undefined,
  bankingDays: undefined,
};

// Form values → the API's `payment` object. Undefined without a method
export const toPaymentTerms = (values: PaymentFormValues): PaymentTerms | undefined =>
  values.method && {
    method: values.method,
    prepaymentPercent: values.prepayment ? Number(values.prepayment) : null,
    bankingDays: values.bankingDays && !isFullPrepayment(values) ? Number(values.bankingDays) : null,
  };

// Fills the edit form. A listing posted before payment terms existed has none:
// the owner chooses the method
export const paymentTermsToFormValues = (terms: PaymentTerms | null | undefined): PaymentFormValues => ({
  method: PAYMENT_METHODS.find((method) => method === terms?.method),
  prepayment: terms?.prepaymentPercent != null ? String(terms.prepaymentPercent) : undefined,
  bankingDays: terms?.bankingDays != null ? String(terms.bankingDays) : undefined,
});

export const isSamePayment = (a: PaymentFormValues, b: PaymentFormValues) => JSON.stringify(toPaymentTerms(a)) === JSON.stringify(toPaymentTerms(b));
