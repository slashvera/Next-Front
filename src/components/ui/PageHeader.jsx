export default function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  actions,
  children,
  className = "",
}) {
  return (
    <header className={`flex flex-wrap items-start justify-between gap-4 ${className}`.trim()}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {eyebrow}
          </p>
        ) : null}
        <div className={`flex items-center gap-2.5 ${eyebrow ? "mt-1" : ""}`.trim()}>
          {Icon ? (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Icon size={19} aria-hidden="true" />
            </span>
          ) : null}
          <h1 className="min-w-0 text-2xl font-bold tracking-tight text-fg">{title}</h1>
        </div>
        {description ? (
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-fg-muted">{description}</p>
        ) : null}
        {children}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
