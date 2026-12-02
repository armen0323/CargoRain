import i18n from "@/i18next/i18next";

// Keeps <html lang> in sync; all supported languages are left-to-right, so switching never touches layout direction
export async function changeLanguage(lang: string) {
  await i18n.changeLanguage(lang);
  if (typeof document !== "undefined") document.documentElement.lang = lang;
}
