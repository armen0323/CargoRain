import { z } from "zod";
import { POSTAL_CODE_REGEX } from "./auth.schema";
import { FEATURES } from "@/consts/features";

export const PAYMENT_DAYS_MIN = 1;
export const PAYMENT_DAYS_MAX = 30;
export const COMPANY_DESCRIPTION_MAX = 500;

// The local part of a phone number (the dial code is picked apart)
const PHONE_LOCAL_REGEX = /^\d{6,12}$/;

// Separators people type in a number; they're stripped before sending
export const stripPhone = (value: string) => value.replace(/[\s()-]/g, "");

export interface ProfileFormValues {
  companyDescription: string;
  city: string;
  streetAddress: string;
  postalCode: string;
  phoneNumber: string;
  whatssAppNumber: string;
  viberNumber: string;
  paymentType: PaymentType | "";
  // Typed as text; only used (and required) for deferred payment
  paymentTimeType: string;
}

// Fields the user may edit via PUT /profile, with the API's rules (mobile: createProfileSchema).
// Name, registration number and country change only through a reviewed request; email and type never.
//
// `saved` is what the server has. A field left as saved always passes, so an old value the rules
// no longer accept doesn't block saving the others. The API can't empty a city, street, phone or
// payment type: once set they can be changed but not cleared (the postal code can be cleared).
export const createProfileSchema = (saved: ProfileFormValues) => {
  const unchanged = (key: keyof ProfileFormValues, value: string) => value === saved[key];

  return z
    .object({
      companyDescription: z.string().trim().max(COMPANY_DESCRIPTION_MAX, "account.descriptionMax"),
      city: z.string().trim().max(100, "auth.cityMax"),
      streetAddress: z.string().trim().max(255, "auth.streetMax"),
      postalCode: z
        .string()
        .trim()
        .refine((v) => v === "" || unchanged("postalCode", v) || POSTAL_CODE_REGEX.test(v), "auth.postalCodeInvalid"),
      phoneNumber: z.string(),
      whatssAppNumber: z.string(),
      viberNumber: z.string(),
      paymentType: z.enum(["cash", "debt"]).or(z.literal("")),
      paymentTimeType: z.string(),
    })
    .superRefine((values, ctx) => {
      const issue = (path: keyof ProfileFormValues, message: string) => ctx.addIssue({ code: "custom", path: [path], message });

      // API minimum is 2 characters
      (
        [
          ["city", "auth.cityRequired", "auth.cityTooShort"],
          ["streetAddress", "auth.streetRequired", "auth.streetTooShort"],
        ] as const
      ).forEach(([key, required, tooShort]) => {
        const value = values[key];
        if (unchanged(key, value)) return;
        if (!value) {
          if (saved[key]) issue(key, required);
        } else if (value.length < 2) issue(key, tooShort);
      });

      (["phoneNumber", "whatssAppNumber", "viberNumber"] as const).forEach((key) => {
        const value = stripPhone(values[key]);
        if (value === stripPhone(saved[key])) return;
        if (!value) {
          if (saved[key]) issue(key, "account.phoneCantRemove");
        } else if (!PHONE_LOCAL_REGEX.test(value)) {
          issue(key, "account.phoneInvalid");
        }
      });

      if (!FEATURES.companyPaymentTerms || values.paymentType !== "debt") return;
      const days = Number(values.paymentTimeType);
      if (!/^\d+$/.test(values.paymentTimeType) || days < PAYMENT_DAYS_MIN || days > PAYMENT_DAYS_MAX) {
        issue("paymentTimeType", "account.paymentDaysInvalid");
      }
    });
};
