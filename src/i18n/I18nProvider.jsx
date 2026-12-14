"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_META,
  getIntlLocale,
  resolveLocale,
} from "./config";
import { getDictionary, translate, translateList } from "./messages";

const STORAGE_KEY = "nym_locale";
const I18nContext = createContext(null);

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function I18nProvider({ initialLocale = DEFAULT_LOCALE, children }) {
  const [locale, setLocaleState] = useState(() => resolveLocale(initialLocale));

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    // Si no había cookie, respeta la última elección guardada en este equipo.
    if (typeof document === "undefined") return;
    const hasCookie = document.cookie
      .split(";")
      .some((item) => item.trim().startsWith(`${LOCALE_COOKIE}=`));
    if (hasCookie) return;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      // Sincronización tras montar: evita desajustes de hidratación con el HTML del servidor.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored && stored !== locale) setLocaleState(resolveLocale(stored));
    } catch {
      // Sin almacenamiento disponible: se mantiene el idioma por defecto.
    }
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback((next) => {
    const value = resolveLocale(next);
    setLocaleState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Ignora almacenamiento no disponible.
    }
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    }
  }, []);

  const t = useCallback(
    (key, vars) => translate(locale, key, vars),
    [locale]
  );

  const tList = useCallback(
    (key, vars) => translateList(locale, key, vars),
    [locale]
  );

  const formatDate = useCallback(
    (value, options) => {
      const date = toDate(value);
      if (!date) return "";
      return new Intl.DateTimeFormat(getIntlLocale(locale), {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...options,
      }).format(date);
    },
    [locale]
  );

  const formatDateTime = useCallback(
    (value, options) => {
      const date = toDate(value);
      if (!date) return "";
      return new Intl.DateTimeFormat(getIntlLocale(locale), {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        ...options,
      }).format(date);
    },
    [locale]
  );

  const formatNumber = useCallback(
    (value, options) => {
      const number = Number(value);
      if (!Number.isFinite(number)) return "";
      return new Intl.NumberFormat(getIntlLocale(locale), options).format(number);
    },
    [locale]
  );

  const months = useCallback(
    (format = "short") => {
      const formatter = new Intl.DateTimeFormat(getIntlLocale(locale), { month: format });
      return Array.from({ length: 12 }, (_, index) =>
        formatter.format(new Date(2024, index, 1))
      );
    },
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      tList,
      formatDate,
      formatDateTime,
      formatNumber,
      months,
      meta: LOCALE_META[locale],
      dictionary: getDictionary(locale),
    }),
    [locale, setLocale, t, tList, formatDate, formatDateTime, formatNumber, months]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n debe usarse dentro de <I18nProvider>");
  }
  return context;
}
