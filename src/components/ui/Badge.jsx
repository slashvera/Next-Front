const VARIANTS = {
  positive: "border-emerald-200 bg-emerald-50 text-emerald-700",
  negative: "border-rose-200 bg-rose-50 text-rose-700",
  neutral: "border-slate-200 bg-slate-50 text-slate-600",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  info: "border-blue-200 bg-blue-50 text-blue-700",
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
