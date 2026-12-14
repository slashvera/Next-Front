export const LOCALES = ["es", "en", "ko"];
export const DEFAULT_LOCALE = "es";
export const LOCALE_COOKIE = "nym_locale";

export const LOCALE_META = {
  es: { label: "Español", short: "ES", intl: "es-NI" },
  en: { label: "English", short: "EN", intl: "en-US" },
  ko: { label: "한국어", short: "KO", intl: "ko-KR" },
};

export function resolveLocale(value) {
  return LOCALES.includes(value) ? value : DEFAULT_LOCALE;
}

export function getIntlLocale(locale) {
  return LOCALE_META[resolveLocale(locale)].intl;
}
