export const controlBase =
  "w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-fg shadow-sm outline-none transition placeholder:text-fg-subtle disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-subtle";

export const controlValid =
  "border-line-strong focus:border-blue-500 focus:ring-4 focus:ring-[var(--accent)]/10";

export const controlInvalid =
  "border-rose-400 bg-rose-500/10 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10";

export function controlClass(invalid, extra = "") {
  return `${controlBase} ${invalid ? controlInvalid : controlValid} ${extra}`.trim();
}

export const primaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-fg-muted shadow-sm transition hover:bg-surface-muted focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-60";

export const dangerButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/25 disabled:cursor-not-allowed disabled:opacity-60";
