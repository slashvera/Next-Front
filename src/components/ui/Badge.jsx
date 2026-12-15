const VARIANTS = {
  positive: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  negative: "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  neutral: "border-line bg-surface-muted text-fg-muted",
  warning: "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  info: "border-blue-500/20 bg-accent-soft text-accent",
};

export function badgeClass(variant = "neutral", className = "") {
  const tone = VARIANTS[variant] || VARIANTS.neutral;
  return `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone} ${className}`.trim();
}

export default function Badge({
  variant = "neutral",
  dot = false,
  print = false,
  className = "",
  children,
}) {
  const printClass = print
    ? `print-chip print-chip-${variant === "positive" ? "positive" : variant === "negative" ? "negative" : "neutral"}`
    : "";

  return (
    <span className={`${badgeClass(variant, className)} ${printClass}`.trim()}>
      {dot ? (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${
            variant === "positive"
              ? "bg-emerald-500"
              : variant === "negative"
                ? "bg-rose-500"
                : variant === "warning"
                  ? "bg-amber-500"
                  : "bg-slate-400"
          }`}
        />
      ) : null}
      {children}
    </span>
  );
}
