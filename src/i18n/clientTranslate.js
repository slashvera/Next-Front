import { DEFAULT_LOCALE, LOCALE_COOKIE, resolveLocale } from "./config";
import { translate } from "./messages";

const STORAGE_KEY = "nym_locale";

/**
 * Traduce fuera de React (por ejemplo, en interceptores de Axios) usando el
 * idioma guardado en la cookie o en localStorage del equipo.
 */
export function translateOutsideReact(key, vars) {
  if (typeof document === "undefined") return translate(DEFAULT_LOCALE, key, vars);

  let locale = DEFAULT_LOCALE;
  const cookie = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${LOCALE_COOKIE}=`));

  if (cookie) {
    locale = resolveLocale(cookie.split("=")[1]);
  } else {
    try {
      locale = resolveLocale(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      locale = DEFAULT_LOCALE;
    }
  }

  return translate(locale, key, vars);
}
