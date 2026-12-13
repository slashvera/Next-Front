export const controlBase =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 disabled:cursor-not-allowed disabled:bg-gray-50";

export const controlValid =
  "border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

export const controlInvalid =
  "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-4 focus:ring-red-500/10";

export function controlClass(invalid, extra = "") {
  return `${controlBase} ${invalid ? controlInvalid : controlValid} ${extra}`.trim();
}

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:cursor-not-allowed disabled:opacity-60";
