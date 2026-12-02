import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { useSettingsStore } from "../store/settings.store";
import en from "./locales/en";
import hy from "./locales/hy";
import ru from "./locales/ru";

// Same resources and languages as the mobile app (en / hy / ru, all LTR).
// The server always renders the fallback language; the persisted locale is
// applied on the client once the settings store has rehydrated (see
// components/providers/i18n-provider.tsx).
export const lng = useSettingsStore.getState().locale;

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: en,
      hy: hy,
      ru: ru,
    },
    lng,
    fallbackLng: "en",
    supportedLngs: ["hy", "en", "ru"],
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;
