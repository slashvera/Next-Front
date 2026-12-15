export default function FormSection({ title, description, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-4 ${className}`}>
      {title ? (
        <header className="mb-4">
          <h3 className="text-sm font-semibold text-fg">{title}</h3>
          {description ? <p className="mt-0.5 text-xs text-fg-subtle">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
