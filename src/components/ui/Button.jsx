"use client";

import Spinner from "@/components/ui/Spinner";

const VARIANTS = {
  primary:
    "bg-accent text-white shadow-sm hover:bg-accent-hover focus-visible:ring-[var(--ring)]",
  secondary:
    "border border-line-strong bg-surface text-fg-muted shadow-sm hover:bg-surface-muted focus-visible:ring-[var(--ring)]",
  ghost: "text-fg-muted hover:bg-surface-muted focus-visible:ring-[var(--ring)]",
  danger:
    "bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-500/25",
  success:
    "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 focus-visible:ring-emerald-500/25",
};

const SIZES = {
  sm: "min-h-9 px-3 py-1.5 text-xs",
  md: "min-h-10 px-4 py-2 text-sm",
  lg: "min-h-11 px-5 py-2.5 text-sm",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel,
  icon: Icon,
  iconRight: IconRight,
  className = "",
  children,
  type = "button",
  disabled,
  ...props
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus:outline-none focus-visible:ring-4 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="inline-flex w-4 shrink-0 justify-center">
          <Spinner size="sm" tone="inherit" />
        </span>
      ) : Icon ? (
        <Icon size={16} aria-hidden="true" />
      ) : null}
      {loading && loadingLabel ? loadingLabel : children}
      {!loading && IconRight ? <IconRight size={16} aria-hidden="true" /> : null}
    </button>
  );
}
