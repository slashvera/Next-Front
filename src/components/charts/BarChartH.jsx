"use client";

const DEFAULT_COLORS = [
  "bg-blue-600",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-orange-500",
];

/**
 * Barras horizontales: ideal para rankings (cursos con más inscritos,
 * estudiantes por ciudad, carga de tutores).
 */
export default function BarChartH({
  data = [],
  valueFormatter = (value) => value,
  colors = DEFAULT_COLORS,
  maxBarHeightClass = "h-2.5",
  labelWidthClass = "",
}) {
  const max = Math.max(...data.map((item) => Number(item.value) || 0), 0);

  return (
    <ul className="space-y-3">
      {data.map((item, index) => {
        const value = Number(item.value) || 0;
        const percent = max > 0 ? Math.max((value / max) * 100, value > 0 ? 4 : 0) : 0;
        const color =
          item.color || colors[index % colors.length] || colors[0];

        return (
          <li key={item.id ?? item.label}>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span
                className={`truncate text-sm text-gray-700 ${labelWidthClass}`}
                title={item.label}
              >
                {item.label}
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-gray-900">
                {valueFormatter(value, item)}
              </span>
            </div>
            <div
              className={`w-full overflow-hidden rounded-full bg-gray-100 ${maxBarHeightClass}`}
              role="img"
              aria-label={`${item.label}: ${valueFormatter(value, item)}`}
            >
              <div
                className={`h-full rounded-full ${color} transition-[width] duration-700 ease-out`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
