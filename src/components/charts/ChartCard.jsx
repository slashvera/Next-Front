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
      className={`flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-xs text-gray-500">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>

      <div className="flex-1">
        {loading ? (
          <ChartSkeleton />
        ) : empty ? (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-4 text-center">
            <p className="text-sm text-gray-500">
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
            <span className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />
            <span className="h-3 w-8 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full animate-pulse rounded-full bg-gray-200"
              style={{ width: `${width}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
