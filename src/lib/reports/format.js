export const UMBRAL_APROBACION = 60;

export const GENERO_ES = {
  Male: "Masculino",
  Female: "Femenino",
  Other: "Otro",
};

export const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

export function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isActiva(matricula) {
  return String(matricula?.estado).toUpperCase() === "ACTIVA";
}

export function promedio(valores = []) {
  const numeros = valores.map(toNumber).filter((valor) => valor !== null);
  if (numeros.length === 0) return null;
  return numeros.reduce((suma, valor) => suma + valor, 0) / numeros.length;
}

export function fmtNota(value) {
  const parsed = toNumber(value);
  return parsed === null ? "—" : parsed.toFixed(2);
}

export function fmtPromedio(value) {
  const parsed = toNumber(value);
  return parsed === null ? "—" : parsed.toFixed(1);
}

export function fmtPorcentaje(value) {
  const parsed = toNumber(value);
  return parsed === null ? "—" : `${parsed.toFixed(1)}%`;
}

export function fmtFecha(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-NI", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function fmtFechaHora(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-NI", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function nombreCompleto(persona) {
  if (!persona) return "—";
  return `${persona.first_name || ""} ${persona.last_name || ""}`.trim() || "—";
}

export function genero(persona) {
  return GENERO_ES[persona?.gender_display] || persona?.gender_display || "Sin dato";
}

export function descargarCsv(nombreArchivo, filas) {
  const csv = filas
    .map((fila) =>
      fila
        .map((celda) => {
          const valor = celda === null || celda === undefined ? "" : String(celda);
          return `"${valor.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
    .join("\r\n");

  // BOM para que Excel respete los acentos.
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}
