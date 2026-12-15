"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useI18n } from "@/i18n";
import { usePreferences } from "@/preferences";

const OPTIONS = [
  { value: "light", icon: Sun, labelKey: "preferences.themeLight" },
  { value: "dark", icon: Moon, labelKey: "preferences.themeDark" },
  { value: "system", icon: Monitor, labelKey: "preferences.themeSystem" },
];

export default function ThemeToggle({ className = "", compact = false }) {
  const { t } = useI18n();
  const { preferences, setPreference } = usePreferences();
  const current = preferences.theme || "system";

  // compact: cycle button (for headers). full: segmented (for settings) - but we export both behaviors
  if (compact) {
    const idx = OPTIONS.findIndex((o) => o.value === current);
    const next = OPTIONS[(idx + 1) % OPTIONS.length];
    const CurrentIcon = (OPTIONS[idx] || OPTIONS[2]).icon;
    return (
      <button
        type="button"
        onClick={() => setPreference("theme", next.value)}
        aria-label={t("common.themeToggle", { value: t(next.labelKey) })}
        title={t("common.themeToggle", { value: t(next.labelKey) })}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--fg-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--fg)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${className}`}
      >
        <CurrentIcon size={18} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("preferences.theme")}
      className={`inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface-muted)] p-1 ${className}`}
    >
      {OPTIONS.map(({ value, icon: Icon, labelKey }) => {
        const active = current === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => setPreference("theme", value)}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${
              active
                ? "bg-[var(--surface)] text-[var(--accent)] shadow-sm"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{t(labelKey)}</span>
          </button>
        );
      })}
    </div>
  );
}
