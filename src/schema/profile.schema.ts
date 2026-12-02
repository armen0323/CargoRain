import { z } from "zod";

// Fields the user may edit via PUT /profile (company name, email, type and country are read-only)
export const profileSchema = z.object({
  companyDescription: z.string().max(500),
  companyAddress: z.string(),
  phoneNumber: z.string(),
  whatssAppNumber: z.string(),
  viberNumber: z.string(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
