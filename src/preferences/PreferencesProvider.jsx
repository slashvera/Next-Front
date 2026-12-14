"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "nym_preferences";

export const DEFAULT_PREFERENCES = {
  density: "comfortable",
  pageSize: 10,
  signatures: true,
  place: "Nicaragua",
  coordination: "Coordinación académica",
  defaultYear: "",
  defaultSemester: "",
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
  };
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      // Sincronización tras montar: evita desajustes de hidratación con el HTML del servidor.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored) setPreferences(normalize(JSON.parse(stored)));
    } catch {
      // Preferencias corruptas: se mantienen los valores por defecto.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.density = preferences.density;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Almacenamiento no disponible.
    }
  }, [preferences]);

  const setPreference = useCallback((key, value) => {
    setPreferences((current) => normalize({ ...current, [key]: value }));
  }, []);

  const updatePreferences = useCallback((patch) => {
    setPreferences((current) => normalize({ ...current, ...patch }));
  }, []);

  const resetPreferences = useCallback(() => {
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
