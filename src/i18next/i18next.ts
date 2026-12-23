import { createInstance, type i18n } from "i18next";
import type { LanguageCode } from "../features/preferences/languages";
import en from "./locales/en";
import hy from "./locales/hy";
import ru from "./locales/ru";

// Same resources and languages as the mobile app (en / hy / ru, all LTR)
const resources = { en, hy, ru };
const instances = new Map<LanguageCode, i18n>();

// One instance per language, not one that switches: the server renders pages in
// different languages at the same time
export const getI18n = (lng: LanguageCode) => {
  let instance = instances.get(lng);
  if (!instance) {
    instance = createInstance({ resources, lng, fallbackLng: "en", supportedLngs: ["hy", "en", "ru"], interpolation: { escapeValue: false } });
    instance.init();
    instances.set(lng, instance);
  }
  return instance;
};
