import { z } from "zod";
import { COUNTRY_CODES } from "../consts";

const COMPANY_NAME_REGEX = /^[A-Za-z\s]+$/;
const REGISTRATION_NUMBER_REGEX = /^[A-Za-z0-9\s\-/]+$/;

// The company details that change only through a reviewed request
export type CompanyChangeKey =
  | "companyName"
  | "companyRegistrationNumber"
  | "country";

// Messages are i18n keys — render them with t(error.message)
const valueSchemas: Record<CompanyChangeKey, z.ZodString> = {
  // Backend only accepts letters and spaces
  companyName: z
    .string()
    .trim()
    .min(1, { message: "auth.companyNameRequired" })
    .regex(COMPANY_NAME_REGEX, "auth.companyNameInvalid"),
  companyRegistrationNumber: z
    .string()
    .trim()
    .min(1, { message: "auth.registrationNumberRequired" })
    .max(30, { message: "auth.registrationNumberMax" })
    .regex(REGISTRATION_NUMBER_REGEX, "auth.registrationNumberInvalid"),
  // Country code (e.g. "AM"); mapped to the English name when sent
  country: z
    .string()
    .refine((code) => (COUNTRY_CODES as readonly string[]).includes(code), {
      message: "auth.countryRequired",
    }),
};

// One sheet edits one detail: its new value plus an optional reason
export const getCompanyChangeSchema = (field: CompanyChangeKey) =>
  z.object({
    value: valueSchemas[field],
    comment: z.string().trim().max(2000),
  });

export type CompanyChangeFormValues = {
  value: string;
  comment: string;
};
