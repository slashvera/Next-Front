"use client";

import { useI18n } from "@/i18n";

const DEFAULT_COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-cyan-500",
];

/**
 * Columnas verticales para comparar periodos o categorías cortas
 * (matrículas por mes, estudiantes por semestre, notas por rango).
 */
export default function ColumnChart({
  data = [],
  valueFormatter = (value) => value,
  colors = DEFAULT_COLORS,
  heightClass = "h-40",
  maxOverride,
}) {
  const { t } = useI18n();
  const max = Math.max(
    ...data.map((item) => Number(item.value) || 0),
    Number(maxOverride) || 0,
    0
  );

  return (
    <div>
      <div
        className={`flex items-end gap-2 ${heightClass}`}
        role="img"
        aria-label={t("charts.column")}
      >
        {data.map((item, index) => {
          const value = Number(item.value) || 0;
          const percent = max > 0 ? (value / max) * 100 : 0;
          const color = item.color || colors[index % colors.length] || colors[0];

          return (
            <div
              key={item.id ?? item.label}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              title={`${item.label}: ${valueFormatter(value, item)}`}
            >
              <span className="mb-1 text-[11px] font-semibold tabular-nums text-gray-700">
                {valueFormatter(value, item)}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className={`w-full max-w-14 rounded-t-md ${color} transition-[height] duration-700 ease-out`}
                  style={{ height: `${Math.max(percent, value > 0 ? 3 : 0)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-2 border-t border-gray-100 pt-2">
        {data.map((item) => (
          <span
            key={`${item.id ?? item.label}-label`}
            className="min-w-0 flex-1 truncate text-center text-[11px] text-gray-500"
            title={item.label}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
