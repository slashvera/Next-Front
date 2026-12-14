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

function resolveValue(locale, key) {
  const dictionary = getDictionary(locale);
  const parts = String(key).split(".");
  let value = dictionary;

  for (const part of parts) {
    if (value == null) break;
    value = value[part];
  }

  return value;
}

function selectPlural(message, locale, vars) {
  const count = Number(vars?.count);
  const rule =
    typeof Intl !== "undefined" && Intl.PluralRules
      ? new Intl.PluralRules(resolveLocale(locale)).select(Number.isFinite(count) ? count : 0)
      : "other";
  return message[rule] ?? message.other ?? message.one ?? "";
}

function interpolate(message, vars) {
  if (!vars) return message;
  return message.replace(/\{(\w+)\}/g, (match, name) => {
    const replacement = vars[name];
    return replacement === undefined || replacement === null ? match : String(replacement);
  });
}

export function translate(locale, key, vars) {
  let message = resolveValue(locale, key);
  if (isPlainObject(message)) message = selectPlural(message, locale, vars);

  if (typeof message !== "string") {
    if (process.env.NODE_ENV !== "production") {
      if (Array.isArray(message)) {
        console.warn(`[i18n] "${key}" es una lista; usa tList(...) en lugar de t(...)`);
      } else {
        console.warn(`[i18n] Falta la clave "${key}" para "${locale}"`);
      }
    }
    return key;
  }

  return interpolate(message, vars);
}

/**
 * Traduce claves cuyo valor es una lista de textos (por ejemplo, los pasos de
 * un formulario). `t()` solo devuelve strings; para arrays se usa esta función.
 * Si la clave no existe o no es una lista, devuelve `[]` para no romper la UI.
 */
export function translateList(locale, key, vars) {
  const value = resolveValue(locale, key);

  if (Array.isArray(value)) {
    return value.map((item) => (typeof item === "string" ? interpolate(item, vars) : item));
  }

  if (process.env.NODE_ENV !== "production") {
    console.warn(`[i18n] La clave "${key}" no es una lista para "${locale}"`);
  }
  return [];
}
