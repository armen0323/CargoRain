import { api } from "../connection/api";
import { EndpointsEnum } from "../enums/endpoints.enum";

type ContactTargetType = "cargo" | "truck" | "company";
export type ContactChannel = "phone" | "whatsapp" | "viber" | "email";

// POST /contact-taps: a tap on a load's, truck's or company's call / WhatsApp / Viber / email,
// for the analytics and onboarding. Fire and forget: the link opens either way, a failure is ignored
export const trackContactTap = (targetType: ContactTargetType, targetId: string, channel: ContactChannel) => {
  api.post(EndpointsEnum.contactTaps, { targetType, targetId, channel }).catch(() => {});
};
