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

const resources = { en, hy, ru };

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: "en",
    supportedLngs: ["hy", "en", "ru"],
    interpolation: {
      escapeValue: false,
    },
  });
} else {
  // Hot reload (dev): this module runs again with the edited locale files, but
  // init() only ever ran once, so new keys never reached i18n and showed raw
  // ("forum.postsCount") until a full page reload. Swap the bundles in place and
  // re-render whatever uses t(). A no-op in production, where this runs once
  for (const [language, bundle] of Object.entries(resources)) {
    i18n.addResourceBundle(language, "translation", bundle.translation, true, true);
  }
  i18n.changeLanguage(i18n.language);
}

export default i18n;
