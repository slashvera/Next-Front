"use client";

import { Check } from "lucide-react";
import { useI18n } from "@/i18n";

export default function FormStepper({ steps, currentStep, onStepClick }) {
  const { t } = useI18n();
  // Si la traducción de los pasos falta o no es una lista, no rompemos el modal.
  const list = Array.isArray(steps) ? steps : [];

  if (list.length === 0) return null;

  return (
    <div className="mb-5">
      <ol className="flex items-center gap-2" aria-label={t("admin.forms.formStepsLabel")}>
        {list.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isDone = stepNumber < currentStep;
          const clickable = Boolean(onStepClick) && isDone;

          const circle = (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition ${
                isDone
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : isActive
                    ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "border-slate-300 bg-white text-slate-500"
              }`}
              aria-hidden="true"
            >
              {isDone ? <Check size={16} /> : stepNumber}
            </span>
          );

          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick(stepNumber)}
                  className="flex items-center gap-2 rounded-lg transition hover:opacity-80 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
                  aria-label={t("admin.forms.backToStep", { step: stepNumber, label })}
                >
                  {circle}
                  <span className="hidden text-xs font-medium text-slate-600 sm:block">
                    {label}
                  </span>
                </button>
              ) : (
                <div
                  className="flex items-center gap-2"
                  aria-current={isActive ? "step" : undefined}
                >
                  {circle}
                  <span
                    className={`hidden text-xs font-medium sm:block ${
                      isActive ? "text-blue-700" : isDone ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              )}

              {index < list.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`h-1 flex-1 rounded-full transition ${
                    isDone ? "bg-emerald-400" : "bg-slate-200"
                  }`}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="mt-3 text-xs text-slate-500" aria-live="polite">
        {t("admin.forms.formProgress", { current: currentStep, total: list.length })} ·{" "}
        {list[currentStep - 1]}
      </p>
    </div>
  );
}
