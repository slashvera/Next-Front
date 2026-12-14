export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center ${className}`.trim()}
    >
      {Icon ? (
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
          <Icon size={22} aria-hidden="true" />
        </span>
      ) : null}
      {title ? <p className="mt-3 text-sm font-semibold text-slate-800">{title}</p> : null}
      {description ? (
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
