export default function FormSection({ title, description, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-gray-200 bg-white p-4 ${className}`}>
      {title ? (
        <header className="mb-4">
          <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
          {description ? <p className="mt-0.5 text-xs text-gray-500">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
