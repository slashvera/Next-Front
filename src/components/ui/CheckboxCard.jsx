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
      className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-muted/60 p-3 transition hover:border-line-strong"
    >
      <input id={id} type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-[var(--line-strong)] transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-surface after:shadow after:transition peer-checked:bg-emerald-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-[var(--ring)]"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-fg">{label}</span>
        {hint ? <span className="block text-xs text-fg-subtle">{hint}</span> : null}
      </span>
      <span
        className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-bold tracking-wide ${
          checked ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-surface-muted text-fg-muted"
        }`}
      >
        {checked ? activeLabel || t("status.activo") : inactiveLabel || t("status.inactivo")}
      </span>
    </label>
  );
}
