import es from "./locales/es";
import en from "./locales/en";
import ko from "./locales/ko";
import { DEFAULT_LOCALE, LOCALES, resolveLocale } from "./config";

export const MESSAGES = { es, en, ko };

function isPlainObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function merge(base, extra) {
  if (!isPlainObject(extra)) return base;
  const result = { ...base };
  Object.entries(extra).forEach(([key, value]) => {
    result[key] =
      isPlainObject(value) && isPlainObject(base?.[key]) ? merge(base[key], value) : value;
  });
  return result;
}

// Los idiomas distintos del español pueden ser parciales: se combinan con es
// para que ninguna clave quede sin texto.
const dictionaries = LOCALES.reduce((acc, locale) => {
  acc[locale] =
    locale === DEFAULT_LOCALE ? MESSAGES[locale] : merge(MESSAGES[DEFAULT_LOCALE], MESSAGES[locale] || {});
  return acc;
}, {});

export function getDictionary(locale) {
  return dictionaries[resolveLocale(locale)];
}

export function translate(locale, key, vars) {
  const dictionary = getDictionary(locale);
  const parts = String(key).split(".");
  let value = dictionary;

  for (const part of parts) {
    if (value == null) break;
    value = value[part];
  }

  let message = value;
  if (isPlainObject(message)) {
    const count = Number(vars?.count);
    const rule =
      typeof Intl !== "undefined" && Intl.PluralRules
        ? new Intl.PluralRules(resolveLocale(locale)).select(Number.isFinite(count) ? count : 0)
        : "other";
    message = message[rule] ?? message.other ?? message.one ?? "";
  }

  if (typeof message !== "string") {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[i18n] Falta la clave "${key}" para "${locale}"`);
    }
    return key;
  }

  if (!vars) return message;
  return message.replace(/\{(\w+)\}/g, (match, name) => {
    const replacement = vars[name];
    return replacement === undefined || replacement === null ? match : String(replacement);
  });
}
