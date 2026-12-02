import { z } from 'zod';
import { EMAIL_REGEX } from './auth.schema';

// Latin letters, with single spaces, hyphens, apostrophes or dots between parts
const FULL_NAME_REGEX = /^[A-Za-z]+([ '.-][A-Za-z]+)*\.?$/;
// Local part only — the dial code is picked separately and prepended on submit
const PHONE_REGEX = /^\d{6,12}$/;

// Messages are i18n keys — render them with t(error.message)
export const inviteMemberSchema = z.object({
  role: z.enum(['dispatcher', 'admin'], { message: 'account.team.roleRequired' }),

  fullName: z
    .string({ message: 'account.team.fullNameRequired' })
    .trim()
    .min(2, { message: 'account.team.fullNameRequired' })
    .max(100, { message: 'account.team.fullNameMax' })
    .regex(FULL_NAME_REGEX, 'account.team.fullNameInvalid'),

  email: z
    .string({ message: 'auth.emailRequired' })
    .trim()
    .min(1, { message: 'auth.emailRequired' })
    .regex(EMAIL_REGEX, 'auth.invalidEmail'),

  phone: z
    .string({ message: 'account.team.phoneRequired' })
    .transform((v) => v.replace(/[\s()-]/g, ''))
    .pipe(
      z
        .string()
        .min(1, { message: 'account.team.phoneRequired' })
        .regex(PHONE_REGEX, 'account.team.phoneInvalid'),
    ),
});

export type InviteMemberInput = z.input<typeof inviteMemberSchema>;
export type InviteMemberValues = z.output<typeof inviteMemberSchema>;
