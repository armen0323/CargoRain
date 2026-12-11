import { z } from "zod";

export const FEEDBACK_TYPES = ["BUG_REPORT", "SUGGESTION", "FEEDBACK"] as const satisfies readonly FeedbackType[];
export const FEEDBACK_MESSAGE_MIN = 10;
export const FEEDBACK_MESSAGE_MAX = 2000;

// POST /tickets limits. Messages are i18n keys — render them with t(error.message)
export const feedbackSchema = z.object({
  type: z.enum(FEEDBACK_TYPES, { message: "feedback.typeRequired" }),
  message: z.string().trim().min(FEEDBACK_MESSAGE_MIN, { message: "feedback.messageMin" }).max(FEEDBACK_MESSAGE_MAX, { message: "feedback.messageMax" }),
});

export type FeedbackFormValues = z.input<typeof feedbackSchema>;
