"use client";

export default function Spinner({
  size = "md",
  tone = "accent",
  label,
  className = "",
}) {
  const sizes = { xs: 14, sm: 16, md: 20, lg: 28, xl: 40 };
  const px = sizes[size] || sizes.md;
  const toneClass =
    tone === "inherit"
      ? "text-current"
      : tone === "muted"
        ? "text-fg-muted"
        : tone === "white"
          ? "text-white"
          : "text-accent";

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex shrink-0 items-center justify-center ${toneClass} ${className}`.trim()}
      style={{ width: px, height: px }}
    >
      <svg
        viewBox="0 0 24 24"
        width={px}
        height={px}
        fill="none"
        className="nym-spin"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
