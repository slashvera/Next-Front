"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Download,
  FileText,
  Filter,
  ListOrdered,
  Loader2,
  Printer,
  RotateCcw,
  UserRound,
  Users,
} from "lucide-react";
import { getCursos } from "@/api/cursos";
import { getStudents } from "@/api/students";
import { getTutors } from "@/api/tutors";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { useNotify } from "@/hooks/useNotify";
import { DOCUMENTOS, buildDocumento, yearsDisponibles } from "@/lib/reports/metrics";
import { UMBRAL_APROBACION, descargarCsv } from "@/lib/reports/format";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { useI18n } from "@/i18n";
import { DEFAULT_PREFERENCES, usePreferences } from "@/preferences";

const ICONS = {
  users: Users,
  list: ListOrdered,
  clipboard: ClipboardList,
  calendar: CalendarDays,
  teacher: UserRound,
  chart: BarChart3,
};

const CODE_TOKENS = {
  "lista-estudiantes": "LIST",
  "roster-curso": "ROST",
  "acta-curso": "ACTA",
  "matriculas-periodo": "MATR",
  "tutores-carga": "TUTR",
  "rendimiento-curso": "REND",
};

const FILTROS_INICIALES = {
  year: "",
  semestre: "",
  cursoId: "",
  estado: "",
  conMatricula: "no",
  estadoEstudiante: "activos",
  estadoTutor: "activos",
};

function FilterField({ htmlFor, label, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-slate-600">
        {label}
      </label>
      {children}
    </div>
  );
}

function SignatureBlock({ label, name }) {
  return (
    <div className="text-center text-[11px] text-slate-600">
      <div className="border-t border-slate-500 pt-1 font-semibold">{name || "\u00A0"}</div>
      <div className="mt-0.5">{label}</div>
    </div>
  );
}

export default function AdminReportsPage() {
  const notify = useNotify();
  const { t, formatDate, formatNumber } = useI18n();
  const { preferences } = usePreferences();

  const [loading, setLoading] = useState(true);
  const [documentoId, setDocumentoId] = useState(DOCUMENTOS[0].id);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [manualFilters, setManualFilters] = useState(null);
  const [data, setData] = useState({
    cursos: [],
    estudiantes: [],
    tutores: [],
    matriculas: [],
    notas: [],
  });

  useEffect(() => {
    let active = true;

    const cargar = async () => {
      try {
        setLoading(true);
        const results = await Promise.allSettled([
          getCursos(),
          getStudents(),
          getTutors(),
          getMatriculas(),
          getNotas(),
        ]);
        if (!active) return;

        const valor = (resultado) =>
          resultado.status === "fulfilled" ? resultado.value.data || [] : [];
        const [cursos, estudiantes, tutores, matriculas, notas] = results;

        results.forEach((resultado, index) => {
          if (resultado.status === "rejected") {
            console.error("Error cargando datos del reporte:", index, resultado.reason);
          }
        });

        setData({
          cursos: valor(cursos),
          estudiantes: valor(estudiantes),
          tutores: valor(tutores),
          matriculas: valor(matriculas),
          notas: valor(notas),
        });
      } catch (error) {
        console.error("Error cargando reportes:", error.response?.data || error);
        if (active) notify.error(t("admin.reports.exportEmpty"));
      } finally {
        if (active) setLoading(false);
      }
    };

    void cargar();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // El periodo por defecto de Preferencias actúa como fallback hasta que el
  // usuario toca los filtros (incluido "todos").
  const filtros = useMemo(
    () =>
      manualFilters ?? {
        ...FILTROS_INICIALES,
        year: preferences.defaultYear || "",
        semestre: preferences.defaultSemester || "",
      },
    [manualFilters, preferences.defaultYear, preferences.defaultSemester]
  );

  const documentoMeta = DOCUMENTOS.find((item) => item.id === documentoId) || DOCUMENTOS[0];
  const years = useMemo(
    () => yearsDisponibles(data.cursos, data.matriculas),
    [data.cursos, data.matriculas]
  );

  const cursoIdEfectivo =
    filtros.cursoId ||
    (documentoMeta.requiereCurso && data.cursos.length > 0
      ? String(data.cursos[0].id_curso)
      : "");

  const documento = useMemo(
    () =>
      buildDocumento(data, documentoId, {
        ...filtros,
        cursoId: cursoIdEfectivo,
      }),
    [data, documentoId, filtros, cursoIdEfectivo]
  );

  const necesitaCurso = documentoMeta.requiereCurso && !documento.curso;
  const sinFilas = documento.filas.length === 0;
  const ancho = documento.ancho === "wide";

  const setFiltro = (clave, valor) => {
    setManualFilters((actual) => {
      const siguiente = { ...(actual ?? filtros), [clave]: valor };
      // Al cambiar de curso, el semestre del filtro se alinea con el del curso
      // solo si el usuario aún no eligió uno.
      if (clave === "cursoId" && !actual.semestre && valor) {
        const curso = data.cursos.find((item) => String(item.id_curso) === String(valor));
        if (curso) siguiente.semestre = String(curso.semestre_curso);
      }
      return siguiente;
    });
  };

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

  const exportar = () => {
    if (sinFilas) {
      notify.warning(t("admin.reports.exportEmpty"));
      return;
    }

    const filas = [
      documento.columnas.map((columna) => t(columna.labelKey)),
      ...documento.filas.map((fila) =>
        documento.columnas.map((columna) => valorCelda(fila, columna))
      ),
    ];
    const sufijo = [filtros.year || "todos", filtros.semestre ? `s${filtros.semestre}` : ""]
      .filter(Boolean)
      .join("-");
    descargarCsv(`${documentoId}-${sufijo}.csv`, filas);
    notify.success(t("admin.reports.exported"));
  };

  const imprimir = () => {
    if (sinFilas) {
      notify.warning(t("admin.reports.printEmpty"));
      return;
    }

    const anterior = document.title;
    document.title = `${t(`reports.docs.${documentoId}.title`)} · NYM`;
    const restaurar = () => {
      document.title = anterior;
      window.removeEventListener("afterprint", restaurar);
    };
    window.addEventListener("afterprint", restaurar);
    window.print();
    setTimeout(restaurar, 1000);
  };

  const filtrosVisibles = documentoMeta.filtros || [];
  const tituloDocumento = t(`reports.docs.${documentoId}.title`);
  const descripcionDocumento = t(`reports.docs.${documentoId}.desc`);
  const fechaEmision = formatDate(new Date(), {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const codigoDocumento = `NYM-${CODE_TOKENS[documentoId] || "DOC"}-${
    documento.periodo.year || "TODOS"
  }-${documento.periodo.semestre || "0"}`;

  const periodoTexto = [
    documento.periodo.year
      ? t("admin.reports.periodYear", { year: documento.periodo.year })
      : t("admin.reports.periodAllYears"),
    documento.periodo.semestre
      ? t("admin.reports.periodSemester", { semester: documento.periodo.semestre })
      : t("admin.reports.periodAllSemesters"),
    documento.curso
      ? `${documento.curso.codigo_curso ? `${documento.curso.codigo_curso} · ` : ""}${
          documento.curso.nombre_curso
        }`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const tutorFirma = documento.detalle?.tutor || "";

  const renderFiltro = () => {
    const campos = [];

    if (filtrosVisibles.includes("year")) {
      campos.push(
        <FilterField key="year" htmlFor="filtro-year" label={t("admin.reports.filterYear")}>
          <Select
            id="filtro-year"
            value={filtros.year}
            onChange={(event) => setFiltro("year", event.target.value)}
            className="py-2"
          >
            <option value="">{t("common.allYears")}</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Select>
        </FilterField>
      );
    }

    if (filtrosVisibles.includes("semestre")) {
      campos.push(
        <FilterField
          key="semestre"
          htmlFor="filtro-semestre"
          label={t("admin.reports.filterSemester")}
        >
          <Select
            id="filtro-semestre"
            value={filtros.semestre}
            onChange={(event) => setFiltro("semestre", event.target.value)}
            className="py-2"
          >
            <option value="">{t("common.allSemesters")}</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </Select>
        </FilterField>
      );
    }

    if (filtrosVisibles.includes("curso")) {
      campos.push(
        <FilterField key="curso" htmlFor="filtro-curso" label={t("admin.reports.filterCourse")}>
          <Select
            id="filtro-curso"
            value={cursoIdEfectivo}
            onChange={(event) => setFiltro("cursoId", event.target.value)}
            className="py-2"
          >
            {data.cursos.length === 0 ? (
              <option value="">{t("admin.reports.noCourses")}</option>
            ) : null}
            {data.cursos.map((curso) => (
              <option key={curso.id_curso} value={curso.id_curso}>
                {curso.codigo_curso ? `${curso.codigo_curso} · ` : ""}
                {curso.nombre_curso}
              </option>
            ))}
          </Select>
        </FilterField>
      );
    }

    if (filtrosVisibles.includes("estado")) {
      campos.push(
        <FilterField key="estado" htmlFor="filtro-estado" label={t("admin.reports.filterState")}>
          <Select
            id="filtro-estado"
            value={filtros.estado}
            onChange={(event) => setFiltro("estado", event.target.value)}
            className="py-2"
          >
            <option value="">{t("common.all")}</option>
            <option value="ACTIVA">{t("status.activa")}</option>
            <option value="INACTIVA">{t("status.inactiva")}</option>
          </Select>
        </FilterField>
      );
    }

    if (filtrosVisibles.includes("conMatricula")) {
      campos.push(
        <FilterField
          key="conMatricula"
          htmlFor="filtro-matricula"
          label={t("admin.reports.filterWithEnrollment")}
        >
          <Select
            id="filtro-matricula"
            value={filtros.conMatricula}
            onChange={(event) => setFiltro("conMatricula", event.target.value)}
            className="py-2"
          >
            <option value="no">{t("admin.reports.withEnrollmentAll")}</option>
            <option value="si">{t("admin.reports.withEnrollmentOnly")}</option>
          </Select>
        </FilterField>
      );
    }

    if (filtrosVisibles.includes("estadoEstudiante")) {
      campos.push(
        <FilterField
          key="estadoEstudiante"
          htmlFor="filtro-estudiante"
          label={t("admin.reports.filterStudents")}
        >
          <Select
            id="filtro-estudiante"
            value={filtros.estadoEstudiante}
            onChange={(event) => setFiltro("estadoEstudiante", event.target.value)}
            className="py-2"
          >
            <option value="activos">{t("admin.reports.studentsActive")}</option>
            <option value="todos">{t("admin.reports.studentsAll")}</option>
          </Select>
        </FilterField>
      );
    }

    if (filtrosVisibles.includes("estadoTutor")) {
      campos.push(
        <FilterField
          key="estadoTutor"
          htmlFor="filtro-tutor"
          label={t("admin.reports.filterTutors")}
        >
          <Select
            id="filtro-tutor"
            value={filtros.estadoTutor}
            onChange={(event) => setFiltro("estadoTutor", event.target.value)}
            className="py-2"
          >
            <option value="activos">{t("admin.reports.studentsActive")}</option>
            <option value="todos">{t("admin.reports.studentsAll")}</option>
          </Select>
        </FilterField>
      );
    }

    return campos;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("admin.reports.eyebrow")}
        icon={FileText}
        title={t("admin.reports.title")}
        description={t("admin.reports.subtitle")}
        className="print-hidden"
        actions={
          <Link
            href="/administrador/dashboard"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            ← {t("common.backToPanel")}
          </Link>
        }
      />

      <div className="print:block lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Catálogo + filtros */}
        <aside className="print-hidden space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t("admin.reports.catalog")}
            </h2>

            <div className="mt-3 lg:hidden">
              <label htmlFor="documento-select" className="sr-only">
                {t("admin.reports.selectDocument")}
              </label>
              <Select
                id="documento-select"
                value={documentoId}
                onChange={(event) => setDocumentoId(event.target.value)}
                className="py-2"
              >
                {DOCUMENTOS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {t(`reports.docs.${item.id}.title`)}
                  </option>
                ))}
              </Select>
              <p className="mt-2 text-xs leading-snug text-slate-600">
                {descripcionDocumento}
              </p>
            </div>

            <ul className="mt-3 hidden space-y-1.5 lg:block">
              {DOCUMENTOS.map((item) => {
                const Icon = ICONS[item.icono] || FileText;
                const activo = item.id === documentoId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setDocumentoId(item.id)}
                      aria-pressed={activo}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15 ${
                        activo
                          ? "border-blue-300 bg-blue-50/70"
                          : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          activo ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Icon size={16} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-sm font-semibold ${
                            activo ? "text-blue-800" : "text-slate-800"
                          }`}
                        >
                          {t(`reports.docs.${item.id}.title`)}
                        </span>
                        <span className="mt-0.5 block text-xs leading-snug text-slate-600">
                          {t(`reports.docs.${item.id}.desc`)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-0">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="reportes-filtros"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600 lg:pointer-events-none"
              >
                <Filter size={14} aria-hidden="true" />
                {t("admin.reports.filters")}
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`lg:hidden ${filtersOpen ? "rotate-180" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={() => setManualFilters(FILTROS_INICIALES)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-slate-800"
              >
                <RotateCcw size={12} aria-hidden="true" />
                {t("common.clear")}
              </button>
            </div>

            <div
              id="reportes-filtros"
              className={`${filtersOpen ? "block" : "hidden"} px-4 py-3 lg:block`}
            >
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">{renderFiltro()}</div>

              {documentoMeta.requiereCurso && data.cursos.length === 0 ? (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  {t("admin.reports.noCoursesHint")}
                </p>
              ) : null}
            </div>
          </section>
        </aside>

        {/* Vista previa */}
        <div className="min-w-0 print:block">
          <div className="print-hidden sticky top-0 z-10 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={imprimir}
                disabled={loading || sinFilas}
                icon={Printer}
                loading={loading}
              >
                {loading ? t("common.loading") : t("admin.reports.printAction")}
              </Button>
              <Button
                variant="secondary"
                onClick={exportar}
                disabled={loading || sinFilas}
                icon={Download}
              >
                {t("common.exportCsv")}
              </Button>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-slate-700" aria-live="polite">
                {t("common.rowCount", { count: documento.filas.length })}
              </p>
              <p className="text-[11px] text-slate-500">
                {ancho
                  ? t("admin.reports.orientationLandscape")
                  : t("admin.reports.orientationPortrait")}{" "}
                · {t("admin.reports.printHint")}
              </p>
            </div>
          </div>

          <article
            className={`print-sheet print-area ${ancho ? "print-sheet-wide" : ""}`}
            aria-label={tituloDocumento}
          >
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
                  <span className="font-semibold text-slate-800">
                    {t("roles.admin")} NYM
                  </span>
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
                    necesitaCurso
                      ? t("admin.reports.emptyNeedCourse")
                      : t("admin.reports.empty")
                  }
                  description={
                    necesitaCurso
                      ? t("admin.reports.emptyNeedCourseHint")
                      : t("admin.reports.emptyHint")
                  }
                />
              ) : (
                <table>
                  <caption className="sr-only">
                    {tituloDocumento} · {periodoTexto}
                  </caption>
                  <thead>
                    <tr>
                      {documento.columnas.map((columna) => (
                        <th
                          key={columna.key}
                          scope="col"
                          className={`${columna.align === "center" ? "text-center" : "text-left"} ${
                            columna.width || ""
                          }`}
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
                    <p className="text-[10px] font-semibold text-slate-500">
                      {t(item.labelKey)}
                    </p>
                    <p className="mt-1 text-lg font-bold tabular text-slate-900">
                      {typeof item.value === "number"
                        ? formatNumber(item.value)
                        : item.value}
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

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-[10px] text-slate-500">
              <span>{t("admin.reports.footerOrg")}</span>
              <span>{tituloDocumento}</span>
            </footer>

            <div className="print-footer" aria-hidden="true">
              <span>{t("admin.reports.footerOrg")}</span>
              <span>{codigoDocumento}</span>
              <span>
                {tituloDocumento} · {fechaEmision}
              </span>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
