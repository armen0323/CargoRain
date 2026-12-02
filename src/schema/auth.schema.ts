import { z } from 'zod';
import { COUNTRY_CODES, SIGNUP_COMPANY_TYPES } from '../consts';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COMPANY_NAME_REGEX = /^[A-Za-z\s]+$/;
// Registration numbers vary by country — allow letters, digits, spaces, dashes and slashes
const REGISTRATION_NUMBER_REGEX = /^[A-Za-z0-9\s\-/]+$/;
const PASSWORD_REGEX =/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&^()\-=+{};:,<.>]).+$/;

// Messages are i18n keys — render them with t(error.message)
export const loginSchema = z.object({
  email: z
    .string({ message: 'auth.emailRequired' })
    .trim()
    .min(1, { message: 'auth.emailRequired' })
    .regex(EMAIL_REGEX, 'auth.invalidEmail'),
  password: z
    .string({ message: 'auth.passwordRequired' })
    .min(1, { message: 'auth.passwordRequired' }),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Password rules, one per check — shared by the schema and the live checklist on signup
export const PASSWORD_RULES = {
  length: (v: string) => v.length >= 8,
  uppercase: (v: string) => /[A-Z]/.test(v),
  lowercase: (v: string) => /[a-z]/.test(v),
  number: (v: string) => /\d/.test(v),
  symbol: (v: string) => /[@$!%*#?&^()\-=+{};:,<.>]/.test(v),
} as const;
export type PasswordRule = keyof typeof PASSWORD_RULES;

// Postal codes vary by country — letters, digits, spaces and dashes, 3–12 chars
const POSTAL_CODE_REGEX = /^[A-Za-z0-9\s-]{3,12}$/;

// Messages are i18n keys — render them with t(error.message)
// Terms consent isn't in the register API; it's validated here only.
export const signupSchema = z
  .object({
    // Step 1
    companyType: z.enum(SIGNUP_COMPANY_TYPES, { message: 'auth.companyTypeRequired' }),

    // Step 2 — backend only accepts letters and spaces
    companyName: z
      .string({ message: 'auth.companyNameRequired' })
      .trim()
      .min(1, { message: 'auth.companyNameRequired' })
      .regex(COMPANY_NAME_REGEX, 'auth.companyNameInvalid'),

    country: z.enum(COUNTRY_CODES, { message: 'auth.countryRequired' }),

    companyRegistrationNumber: z
      .string({ message: 'auth.registrationNumberRequired' })
      .trim()
      .min(1, { message: 'auth.registrationNumberRequired' })
      .max(30, { message: 'auth.registrationNumberMax' })
      .regex(REGISTRATION_NUMBER_REGEX, 'auth.registrationNumberInvalid'),

    city: z
      .string({ message: 'auth.cityRequired' })
      .trim()
      .min(1, { message: 'auth.cityRequired' })
      .max(100),

    street: z
      .string({ message: 'auth.streetRequired' })
      .trim()
      .min(2, { message: 'auth.streetRequired' }) // API minimum is 2
      .max(255),

    // Optional — only validated when filled in
    postalCode: z
      .string()
      .trim()
      .refine((v) => v === '' || POSTAL_CODE_REGEX.test(v), 'auth.postalCodeInvalid'),

    email: z
      .string({ message: 'auth.emailRequired' })
      .trim()
      .min(1, { message: 'auth.emailRequired' })
      .regex(EMAIL_REGEX, 'auth.invalidEmail'),

    // Step 3
    password: z
      .string({ message: 'auth.passwordRequired' })
      .min(8, { message: 'auth.passwordMin' })
      .max(50, { message: 'auth.passwordMax' })
      .regex(PASSWORD_REGEX, 'auth.passwordRule'),

    confirmPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(1, { message: 'auth.passwordRequired' }),

    acceptedTerms: z.boolean().refine((v) => v, { message: 'auth.termsRequired' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'auth.passwordsDontMatch',
  });


// Fields validated before leaving each signup step
export const SIGNUP_STEP_FIELDS: (keyof SignupInput)[][] = [
  ['companyType'],
  ['companyName', 'country', 'companyRegistrationNumber', 'city', 'street', 'postalCode', 'email'],
  ['password', 'confirmPassword', 'acceptedTerms'],
];

export const forgotPasswordSchema = z.object({
  email: z
    .string({ message: 'auth.emailRequired' })
    .trim()
    .min(1, { message: 'auth.emailRequired' })
    .regex(EMAIL_REGEX, 'auth.invalidEmail'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// New password after a reset — same rules as signup
export const createPasswordSchema = z
  .object({
    password: z
      .string({ message: 'auth.passwordRequired' })
      .min(8, { message: 'auth.passwordMin' })
      .max(50, { message: 'auth.passwordMax' })
      .regex(PASSWORD_REGEX, 'auth.passwordRule'),

    confirmPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(1, { message: 'auth.passwordRequired' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.passwordsDontMatch',
    path: ['confirmPassword'],
  });

export type CreatePasswordInput = z.infer<typeof createPasswordSchema>;
// Logged-in password change (Account → Change password)
export const createNewPasswordSchema = z
  .object({
    currentPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(1, { message: 'auth.passwordRequired' }),

    newPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(8, { message: 'auth.passwordMin' })
      .max(50, { message: 'auth.passwordMax' })
      .regex(PASSWORD_REGEX, 'auth.passwordRule'),

    confirmPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(1, { message: 'auth.passwordRequired' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'auth.passwordsDontMatch',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'auth.newPasswordSameAsCurrent',
    path: ['newPassword'],
  });

export type CreateNewPasswordInput = z.infer<typeof createNewPasswordSchema>;
export type SignupInput = z.infer<typeof signupSchema>;

// First sign-in with a temporary password (dispatchers/admins). The server also rejects
// reusing the temporary password, since the app never keeps it.
export const setInitialPasswordSchema = z
  .object({
    newPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(8, { message: 'auth.passwordMin' })
      .max(50, { message: 'auth.passwordMax' })
      .regex(PASSWORD_REGEX, 'auth.passwordRule'),

    confirmPassword: z
      .string({ message: 'auth.passwordRequired' })
      .min(1, { message: 'auth.passwordRequired' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'auth.passwordsDontMatch',
    path: ['confirmPassword'],
  });

export type SetInitialPasswordInput = z.infer<typeof setInitialPasswordSchema>;
