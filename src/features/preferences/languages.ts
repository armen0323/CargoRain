export type LanguageCode = "hy" | "en" | "ru";
export interface LanguageOption {
  code: LanguageCode;
  native: string;
  english: string;
  flag: string;
  // Shown in the language itself, so users recognize it before reading any label
  greeting: string;
  tagline: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: "hy",
    native: "Հայերեն",
    english: "Armenian",
    flag: "🇦🇲",
    greeting: "Բարև",
    tagline: "Բոլոր բեռները՝ մեկ վայրում",
  },
  {
    code: "en",
    native: "English",
    english: "English",
    flag: "🇬🇧",
    greeting: "Hello",
    tagline: "One board. Every load, every lane.",
  },
  {
    code: "ru",
    native: "Русский",
    english: "Russian",
    flag: "🇷🇺",
    greeting: "Привет",
    tagline: "Все грузы — на одной бирже",
  },
];
