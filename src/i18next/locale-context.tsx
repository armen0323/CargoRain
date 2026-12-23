"use client";

import { createContext, useContext } from "react";
import type { LanguageCode } from "@/features/preferences/languages";
import { DEFAULT_LOCALE } from "./locale";

// Set by I18nProvider from the URL's language
export const LocaleContext = createContext<LanguageCode>(DEFAULT_LOCALE);

export const useLocale = () => useContext(LocaleContext);
