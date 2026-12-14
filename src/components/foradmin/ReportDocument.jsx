"use client";

import { FileText, Loader2 } from "lucide-react";
import { UMBRAL_APROBACION } from "@/lib/reports/format";
import { DEFAULT_PREFERENCES, usePreferences } from "@/preferences";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { useI18n } from "@/i18n";

function SignatureBlock({ label, name }) {
  return (
    <div className="text-center text-[11px] text-slate-600">
      <div className="border-t border-slate-500 pt-1 font-semibold">{name || "\u00A0"}</div>
      <div className="mt-0.5">{label}</div>
    </div>
  );
}

/**
 * Documento imprimible. Se usa dos veces: una en la vista previa de pantalla y
 * otra dentro de `PrintPortal`, que es lo único visible al imprimir.
 */
export default function ReportDocument({
  documento,
  tituloDocumento,
  periodoTexto,
  fechaEmision,
  codigoDocumento,
  loading,
  sinFilas,
  necesitaCurso,
}) {
  const { t, formatDate, formatNumber } = useI18n();
  const { preferences } = usePreferences();

  const valorCelda = (fila, columna) => {
    const raw = fila[columna.key];
    if (columna.key === "estado" || columna.key === "resultado") {
      return t(`status.${raw}`);
    }
    if (columna.key === "generoKey") return t(`gender.${raw}`);
    if (columna.date) return formatDate(raw);
    if (typeof raw === "number") return formatNumber(raw);
    return raw ?? t("common.notAvailable");
  };

  const tutorFirma = documento.detalle?.tutor || "";

  return (
    <article className="print-sheet" aria-label={tituloDocumento}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.18em] text-blue-700">
            {t("common.appName")} · {t("common.platform")}
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">{tituloDocumento}</h1>
          <p className="mt-0.5 text-sm text-slate-600">{periodoTexto}</p>
        </div>
        <div className="text-right text-[11px] leading-relaxed text-slate-600">
          <p>
            <span className="font-semibold text-slate-500">{t("admin.reports.issued")}: </span>
            <span className="font-semibold text-slate-800">{fechaEmision}</span>
          </p>
          <p>
            <span className="font-semibold text-slate-500">{t("admin.reports.issuedBy")}: </span>
            <span className="font-semibold text-slate-800">{t("roles.admin")} NYM</span>
          </p>
          <p>
            <span className="font-semibold text-slate-500">{t("admin.reports.threshold")}: </span>
            <span className="font-semibold text-slate-800">{UMBRAL_APROBACION}</span>
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-500">{codigoDocumento}</p>
        </div>
      </header>

      {documento.id === "acta-curso" && documento.curso ? (
        <div className="print-block mt-4 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
          <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="font-semibold text-slate-500">{t("admin.reports.tutor")}</p>
            <p className="mt-0.5 font-medium text-slate-800">
              {documento.detalle.tutor || t("common.notAvailable")}
            </p>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="font-semibold text-slate-500">{t("admin.reports.credits")}</p>
            <p className="mt-0.5 font-medium text-slate-800">{documento.detalle.creditos}</p>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="font-semibold text-slate-500">{t("admin.reports.enrolled")}</p>
            <p className="mt-0.5 font-medium text-slate-800">{documento.filas.length}</p>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="font-semibold text-slate-500">{t("admin.reports.semester")}</p>
            <p className="mt-0.5 font-medium text-slate-800">
              {documento.curso.semestre_curso}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-5 overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 py-12 text-sm text-slate-600">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            {t("admin.reports.generating")}
          </div>
        ) : sinFilas ? (
          <EmptyState
            icon={FileText}
            title={
              necesitaCurso ? t("admin.reports.emptyNeedCourse") : t("admin.reports.empty")
            }
            description={
              necesitaCurso
                ? t("admin.reports.emptyNeedCourseHint")
                : t("admin.reports.emptyHint")
            }
          />
        ) : (
          <table className={documento.columnas.length >= 9 ? "print-dense" : undefined}>
            <caption className="sr-only">
              {tituloDocumento} · {periodoTexto}
            </caption>
            <colgroup>
              {documento.columnas.map((columna) => (
                <col key={columna.key} style={columna.width ? { width: columna.width } : undefined} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {documento.columnas.map((columna) => (
                  <th
                    key={columna.key}
                    scope="col"
                    className={columna.align === "center" ? "text-center" : "text-left"}
                  >
                    {t(columna.labelKey)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {documento.filas.map((fila, index) => (
                <tr key={fila.numero ?? index}>
                  {documento.columnas.map((columna) => {
                    const raw = fila[columna.key];
                    const clase = `${
                      columna.align === "center" ? "text-center" : "text-left"
                    }${columna.numeric ? " tabular" : ""}`;

                    if (columna.key === "estado" || columna.key === "resultado") {
                      const activo = ["activo", "activa", "aprobado"].includes(raw);
                      const inactivo = ["inactivo", "inactiva", "reprobado"].includes(raw);
                      return (
                        <td key={columna.key} className={clase}>
                          <Badge
                            variant={activo ? "positive" : inactivo ? "negative" : "neutral"}
                            print
                          >
                            {t(`status.${raw}`)}
                          </Badge>
                        </td>
                      );
                    }

                    return (
                      <td key={columna.key} className={clase}>
                        {valorCelda(fila, columna)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && !sinFilas && documento.resumen.length > 0 ? (
        <div className="print-block mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {documento.resumen.map((item) => (
            <div
              key={item.labelKey}
              className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-center"
            >
              <p className="text-[10px] font-semibold text-slate-500">{t(item.labelKey)}</p>
              <p className="mt-1 text-lg font-bold tabular text-slate-900">
                {typeof item.value === "number" ? formatNumber(item.value) : item.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {preferences.signatures && !loading && !sinFilas ? (
        <div className="print-signatures mt-10">
          <p className="text-[11px] text-slate-600">
            <span className="font-semibold">{t("admin.reports.placeDate")}: </span>
            {preferences.place || "Nicaragua"}, {fechaEmision}
          </p>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {tutorFirma ? (
              <SignatureBlock label={t("admin.reports.signatureTutor")} name={tutorFirma} />
            ) : null}
            <SignatureBlock
              label={
                preferences.coordination &&
                preferences.coordination !== DEFAULT_PREFERENCES.coordination
                  ? preferences.coordination
                  : t("admin.reports.signatureCoordination")
              }
              name={t("roles.admin")}
            />
          </div>
        </div>
      ) : null}

      <footer className="print-doc-footer">
        <span>{t("admin.reports.footerOrg")}</span>
        <span>{codigoDocumento}</span>
        <span>
          {tituloDocumento} · {fechaEmision}
        </span>
      </footer>
    </article>
  );
}
