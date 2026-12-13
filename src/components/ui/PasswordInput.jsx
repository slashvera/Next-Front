"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { controlClass } from "./fieldStyles";

const LEVELS = [
  { label: "Muy débil", bar: "bg-red-500", text: "text-red-600" },
  { label: "Débil", bar: "bg-orange-500", text: "text-orange-600" },
  { label: "Aceptable", bar: "bg-amber-500", text: "text-amber-600" },
  { label: "Buena", bar: "bg-emerald-500", text: "text-emerald-600" },
  { label: "Excelente", bar: "bg-emerald-600", text: "text-emerald-700" },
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
  const [visible, setVisible] = useState(false);
  const value = typeof props.value === "string" ? props.value : "";
  const level = LEVELS[strengthScore(value)];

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
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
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
            Seguridad: {level.label}
          </p>
        </div>
      ) : null}
    </div>
  );
}
