"use client";

import { useI18n } from "@/i18n";

export default function CheckboxCard({
  id,
  label,
  hint,
  checked = false,
  activeLabel,
  inactiveLabel,
  ...props
}) {
  const { t } = useI18n();

  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 transition hover:border-slate-300"
    >
      <input id={id} type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-emerald-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-blue-500/20"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
      </span>
      <span
        className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-bold tracking-wide ${
          checked ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
        }`}
      >
        {checked ? activeLabel || t("status.activo") : inactiveLabel || t("status.inactivo")}
      </span>
    </label>
  );
}
