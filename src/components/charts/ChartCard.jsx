"use client";

import { useI18n } from "@/i18n";

/**
 * Tarjeta contenedora de gráficos.
 * Maneja estado de carga (skeleton), vacío y acciones del encabezado.
 */
export default function ChartCard({
  title,
  description,
  action,
  loading = false,
  empty = false,
  emptyMessage,
  className = "",
  children,
}) {
  const { t } = useI18n();

  return (
    <section
      className={`flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5 shadow-sm ${className}`}
      aria-busy={loading}
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-fg">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-xs text-fg-subtle">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>

      <div className="flex-1">
        {loading ? (
          <ChartSkeleton />
        ) : empty ? (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-line bg-surface-muted/60 px-4 text-center">
            <p className="text-sm text-fg-subtle">
              {emptyMessage || t("admin.dashboard.emptyMessage")}
            </p>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

function ChartSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[80, 60, 70, 45].map((width, index) => (
        <div key={index} className="space-y-1.5">
          <div className="flex justify-between gap-3">
            <span className="skeleton h-3 w-1/3" />
            <span className="skeleton h-3 w-8" />
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div className="skeleton h-full rounded-full" style={{ width: `${width}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
