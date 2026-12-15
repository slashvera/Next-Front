"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { controlClass } from "./fieldStyles";
import { useI18n } from "@/i18n";

const LEVEL_STYLES = [
  { bar: "bg-red-500", text: "text-red-600", key: "veryWeak" },
  { bar: "bg-orange-500", text: "text-orange-600", key: "weak" },
  { bar: "bg-amber-500", text: "text-amber-600", key: "fair" },
  { bar: "bg-emerald-500", text: "text-emerald-600", key: "good" },
  { bar: "bg-emerald-600", text: "text-emerald-700", key: "excellent" },
];

function strengthScore(value = "") {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  if (value.length >= 12) score += 1;
  return Math.min(score, 4);
}

export default function PasswordInput({
  invalid = false,
  showStrength = false,
  className = "",
  ...props
}) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const value = typeof props.value === "string" ? props.value : "";
  const level = LEVEL_STYLES[strengthScore(value)];
  const levelLabel = useMemo(
    () => t(`password.levels.${level.key}`),
    [t, level.key]
  );

  return (
    <div>
      <div className="relative">
        <input
          {...props}
          type={visible ? "text" : "password"}
          aria-invalid={invalid || undefined}
          className={controlClass(invalid, `pr-11 ${className}`)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("password.hide") : t("password.show")}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-fg-subtle transition hover:bg-surface-muted hover:text-fg-muted"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showStrength && value ? (
        <div className="mt-2">
          <div className="flex gap-1" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full ${
                  index < strengthScore(value) ? level.bar : "bg-gray-200"
                }`}
              />
            ))}
          </div>
          <p className={`mt-1 text-xs font-medium ${level.text}`}>
            {t("password.strength")}: {levelLabel}
          </p>
        </div>
      ) : null}
    </div>
  );
}
