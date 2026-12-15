"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_THEME, THEME_COOKIE, resolveTheme } from "@/theme/config";

const STORAGE_KEY = "nym_preferences";

export const DEFAULT_PREFERENCES = {
  density: "comfortable",
  pageSize: 10,
  signatures: true,
  place: "Nicaragua",
  coordination: "CoordinaciA3n acadAcmica",
  defaultYear: "",
  defaultSemester: "",
  theme: DEFAULT_THEME,
};

const PreferencesContext = createContext(null);

function normalize(raw) {
  if (!raw || typeof raw !== "object") return DEFAULT_PREFERENCES;
  return {
    ...DEFAULT_PREFERENCES,
    ...raw,
    density: raw.density === "compact" ? "compact" : "comfortable",
    pageSize: [10, 25, 50].includes(Number(raw.pageSize)) ? Number(raw.pageSize) : 10,
    signatures: raw.signatures !== false,
    place: typeof raw.place === "string" ? raw.place : DEFAULT_PREFERENCES.place,
    coordination:
      typeof raw.coordination === "string" ? raw.coordination : DEFAULT_PREFERENCES.coordination,
    defaultYear: raw.defaultYear ? String(raw.defaultYear) : "",
    defaultSemester: ["1", "2"].includes(String(raw.defaultSemester))
      ? String(raw.defaultSemester)
      : "",
    theme: resolveTheme(raw.theme),
  };
}

function getCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name, value) {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function resolveActiveTheme(preference) {
  if (preference === "light" || preference === "dark") return preference;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

function applyTheme(preference) {
  if (typeof document === "undefined") return "light";
  const active = resolveActiveTheme(preference);
  const root = document.documentElement;
  root.dataset.theme = active;
  root.dataset.themePref = preference;
  root.style.colorScheme = active;
  return active;
}

export function PreferencesProvider({ children, initialTheme = DEFAULT_THEME }) {
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    theme: resolveTheme(initialTheme),
  }));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Sincronización tras montar: evita desajustes de hidratación con el HTML del servidor.
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const normalized = normalize(JSON.parse(stored));
        // cookie is the server-readable source of truth for theme
        const cookieTheme = resolveTheme(getCookie(THEME_COOKIE));
        if (cookieTheme && cookieTheme !== DEFAULT_THEME) {
          normalized.theme = cookieTheme;
        }
        setPreferences(normalized);
      } else {
        const cookieTheme = resolveTheme(getCookie(THEME_COOKIE));
        if (cookieTheme) setPreferences((c) => ({ ...c, theme: cookieTheme }));
      }
    } catch {
      // Preferencias corruptas: se mantienen los valores por defecto.
    } finally {
      setReady(true);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.dataset.density = preferences.density;
    applyTheme(preferences.theme);
    setCookie(THEME_COOKIE, preferences.theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Almacenamiento no disponible.
    }
  }, [preferences]);

  // Follow system changes when preference is "system"
  useEffect(() => {
    if (preferences.theme !== "system" || typeof window === "undefined" || !window.matchMedia) {
      return undefined;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [preferences.theme]);

  const setPreference = useCallback((key, value) => {
    setPreferences((current) => normalize({ ...current, [key]: value }));
  }, []);

  const updatePreferences = useCallback((patch) => {
    setPreferences((current) => normalize({ ...current, ...patch }));
  }, []);

  const resetPreferences = useCallback(() => {
    // preserve theme on reset? no, reset to defaults (system)
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const value = useMemo(
    () => ({ preferences, ready, setPreference, updatePreferences, resetPreferences }),
    [preferences, ready, setPreference, updatePreferences, resetPreferences]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences debe usarse dentro de <PreferencesProvider>");
  }
  return context;
}
