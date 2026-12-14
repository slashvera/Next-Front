export const UMBRAL_APROBACION = 60;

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

export function resultadoToken(value) {
  const numero = toNumber(value);
  if (numero === null) return "sinNota";
  return numero >= UMBRAL_APROBACION ? "aprobado" : "reprobado";
}

export function generoKey(persona) {
  return persona?.gender_display || persona?.gender || "unknown";
}

export function nombreCompleto(persona) {
  if (!persona) return "—";
  return `${persona.first_name || ""} ${persona.last_name || ""}`.trim() || "—";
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

  // BOM para que Excel respete acentos y hangul.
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
