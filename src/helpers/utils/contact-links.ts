// Official brand colors, the same in every app theme
export const WHATSAPP_COLOR = "#25D366";
export const VIBER_COLOR = "#7360F2";

export const getPhoneDigits = (phone: string) => phone.replace(/\D/g, "");

export const getPhoneUrl = (phone: string) =>
  `tel:${phone.replace(/[^\d+]/g, "")}`;

export const getWhatsAppUrl = (phone: string) =>
  `https://wa.me/${getPhoneDigits(phone)}`;

export const getViberUrl = (phone: string) =>
  // Viber desktop/web needs the leading "+" encoded (mobile Android did too)
  `viber://chat?number=%2B${getPhoneDigits(phone)}`;

export const getEmailUrl = (email: string) => `mailto:${email}`;
