"use client";

import { useI18n } from "@/i18n";

const DEFAULT_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

const SIZE = 132;
const STROKE = 20;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Dona para distribuciones (género, estado de matrícula, aprobados vs.
 * reprobados). Siempre incluye leyenda con porcentajes.
 */
export default function DonutChart({
  data = [],
  centerLabel,
  valueFormatter = (value) => value,
  colors = DEFAULT_COLORS,
  showLegend = true,
}) {
  const { t } = useI18n();
  const segments = data.filter((item) => Number(item.value) > 0);
  const total = segments.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  const segmentsConOffset = segments.map((item, index) => {
    const value = Number(item.value) || 0;
    const length = total > 0 ? (value / total) * CIRCUMFERENCE : 0;
    const offset =
      total > 0
        ? segments
            .slice(0, index)
            .reduce(
              (sum, previo) => sum + ((Number(previo.value) || 0) / total) * CIRCUMFERENCE,
              0
            )
        : 0;
    return { ...item, value, length, offset };
  });

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`${t("charts.distribution")}: ${segments
            .map((item) => `${item.label} ${valueFormatter(item.value, item)}`)
            .join(", ")}`}
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--chart-grid)"
            strokeWidth={STROKE}
          />
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {segmentsConOffset.map((item, index) => {
              const dash = Math.max(item.length - 2, 0);
              return (
                <circle
                  key={item.label}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={item.color || colors[index % colors.length]}
                  strokeWidth={STROKE}
                  strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                  strokeDashoffset={-item.offset}
                  strokeLinecap="butt"
                />
              );
            })}
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold tabular-nums text-fg">
            {valueFormatter(total)}
          </span>
          <span className="px-6 text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
            {centerLabel || t("charts.total")}
          </span>
        </div>
      </div>

      {showLegend ? (
        <ul className="w-full min-w-0 space-y-2">
          {data.map((item, index) => {
            const value = Number(item.value) || 0;
            const percent = total > 0 ? Math.round((value / total) * 100) : 0;
            return (
              <li key={item.label} className="flex items-center gap-2 text-sm">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color || colors[index % colors.length] }}
                />
                <span className="min-w-0 flex-1 truncate text-fg-muted" title={item.label}>
                  {item.label}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-fg">
                  {valueFormatter(value, item)}
                </span>
                <span className="w-10 shrink-0 text-right text-xs tabular-nums text-fg-subtle">
                  {percent}%
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
