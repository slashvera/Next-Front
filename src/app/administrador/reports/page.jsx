"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Download,
  FileText,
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
import { primaryButton, secondaryButton } from "@/components/ui/fieldStyles";

const ICONS = {
  users: Users,
  list: ListOrdered,
  clipboard: ClipboardList,
  calendar: CalendarDays,
  teacher: UserRound,
  chart: BarChart3,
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

function Label({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500"
    >
      {children}
    </label>
  );
}

function EstadoChip({ value }) {
  const texto = String(value || "—");
  const activo = ["activo", "activa"].includes(texto.toLowerCase());
  const inactivo = ["inactivo", "inactiva"].includes(texto.toLowerCase());

  if (!activo && !inactivo) return <span>{texto}</span>;

  return (
    <span
      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        activo
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-rose-200 bg-rose-50 text-rose-700"
      }`}
    >
      {texto}
    </span>
  );
}

function ResultadoChip({ value }) {
  const texto = String(value || "Sin nota");
  const clases =
    texto === "Aprobado"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : texto === "Reprobado"
        ? "border-rose-200 bg-rose-50 text-rose-700"
        : "border-gray-200 bg-gray-50 text-gray-500";

  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${clases}`}>
      {texto}
    </span>
  );
}

function EmptyDocument({ requiereCurso }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-12 text-center">
      <FileText size={28} className="mx-auto text-gray-400" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-gray-700">
        {requiereCurso
          ? "Selecciona un curso para generar este documento."
          : "No hay datos para los filtros seleccionados."}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        {requiereCurso
          ? "Elige un curso en el panel de filtros."
          : "Prueba cambiando el año o el semestre."}
      </p>
    </div>
  );
}

export default function AdminReportsPage() {
  const notify = useNotify();
  const [loading, setLoading] = useState(true);
  const [documentoId, setDocumentoId] = useState(DOCUMENTOS[0].id);
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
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
        if (active) notify.error("No se pudieron cargar los datos del reporte.");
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

  const setFiltro = (clave, valor) => {
    setFiltros((actual) => {
      const siguiente = { ...actual, [clave]: valor };
      // Al cambiar de curso, el semestre del filtro se alinea con el del curso
      // solo si el usuario aún no eligió uno.
      if (clave === "cursoId" && !actual.semestre && valor) {
        const curso = data.cursos.find((item) => String(item.id_curso) === String(valor));
        if (curso) siguiente.semestre = String(curso.semestre_curso);
      }
      return siguiente;
    });
  };

  const exportar = () => {
    if (sinFilas) {
      notify.warning("No hay filas para exportar con los filtros actuales.");
      return;
    }

    const filas = [
      documento.columnas.map((columna) => columna.label),
      ...documento.filas.map((fila) =>
        documento.columnas.map((columna) => fila[columna.key])
      ),
    ];
    const sufijo = [filtros.year || "todos", filtros.semestre ? `s${filtros.semestre}` : ""]
      .filter(Boolean)
      .join("-");
    descargarCsv(`${documentoId}-${sufijo}.csv`, filas);
    notify.success("Documento exportado en CSV.");
  };

  const imprimir = () => {
    if (sinFilas) {
      notify.warning("No hay filas para imprimir con los filtros actuales.");
      return;
    }
    window.print();
  };

  const filtrosVisibles = documentoMeta.filtros || [];
  const fechaEmision = new Date().toLocaleDateString("es-NI", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="print-hidden flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
            <FileText size={14} aria-hidden="true" />
            Centro de documentos
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">Reportes imprimibles</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Genera listas oficiales, actas y resúmenes en formato A4. Puedes imprimirlos o
            guardarlos como PDF desde el diálogo del navegador, y exportar los datos en CSV.
          </p>
        </div>
        <Link
          href="/administrador/dashboard"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Volver al panel
        </Link>
      </div>

      <div className="print:block lg:grid lg:grid-cols-[320px,minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Catálogo + filtros */}
        <aside className="print-hidden space-y-4">
          <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Documentos disponibles
            </h2>
            <ul className="mt-3 space-y-1.5">
              {DOCUMENTOS.map((item) => {
                const Icon = ICONS[item.icono] || FileText;
                const activo = item.id === documentoId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setDocumentoId(item.id)}
                      aria-pressed={activo}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition focus:outline-none focus:ring-4 focus:ring-blue-500/15 ${
                        activo
                          ? "border-blue-300 bg-blue-50/70"
                          : "border-transparent hover:border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          activo ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        <Icon size={16} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-sm font-semibold ${
                            activo ? "text-blue-800" : "text-gray-800"
                          }`}
                        >
                          {item.titulo}
                        </span>
                        <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                          {item.descripcion}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Filtros
              </h2>
              <button
                type="button"
                onClick={() => setFiltros(FILTROS_INICIALES)}
                className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 transition hover:text-gray-800"
              >
                <RotateCcw size={12} aria-hidden="true" />
                Limpiar
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-1">
              {filtrosVisibles.includes("year") ? (
                <div>
                  <Label htmlFor="filtro-year">Año académico</Label>
                  <Select
                    id="filtro-year"
                    value={filtros.year}
                    onChange={(event) => setFiltro("year", event.target.value)}
                    className="py-2"
                  >
                    <option value="">Todos los años</option>
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              {filtrosVisibles.includes("semestre") ? (
                <div>
                  <Label htmlFor="filtro-semestre">Semestre</Label>
                  <Select
                    id="filtro-semestre"
                    value={filtros.semestre}
                    onChange={(event) => setFiltro("semestre", event.target.value)}
                    className="py-2"
                  >
                    <option value="">Todos</option>
                    <option value="1">Semestre 1</option>
                    <option value="2">Semestre 2</option>
                  </Select>
                </div>
              ) : null}

              {filtrosVisibles.includes("curso") ? (
                <div>
                  <Label htmlFor="filtro-curso">Curso</Label>
                  <Select
                    id="filtro-curso"
                    value={cursoIdEfectivo}
                    onChange={(event) => setFiltro("cursoId", event.target.value)}
                    className="py-2"
                  >
                    {data.cursos.length === 0 ? (
                      <option value="">Sin cursos registrados</option>
                    ) : null}
                    {data.cursos.map((curso) => (
                      <option key={curso.id_curso} value={curso.id_curso}>
                        {curso.codigo_curso ? `${curso.codigo_curso} · ` : ""}
                        {curso.nombre_curso}
                      </option>
                    ))}
                  </Select>
                </div>
              ) : null}

              {filtrosVisibles.includes("estado") ? (
                <div>
                  <Label htmlFor="filtro-estado">Estado de matrícula</Label>
                  <Select
                    id="filtro-estado"
                    value={filtros.estado}
                    onChange={(event) => setFiltro("estado", event.target.value)}
                    className="py-2"
                  >
                    <option value="">Todos</option>
                    <option value="ACTIVA">Activas</option>
                    <option value="INACTIVA">Inactivas</option>
                  </Select>
                </div>
              ) : null}

              {filtrosVisibles.includes("conMatricula") ? (
                <div>
                  <Label htmlFor="filtro-matricula">Matrículas activas</Label>
                  <Select
                    id="filtro-matricula"
                    value={filtros.conMatricula}
                    onChange={(event) => setFiltro("conMatricula", event.target.value)}
                    className="py-2"
                  >
                    <option value="no">Incluir a todos</option>
                    <option value="si">Solo con matrícula activa</option>
                  </Select>
                </div>
              ) : null}

              {filtrosVisibles.includes("estadoEstudiante") ? (
                <div>
                  <Label htmlFor="filtro-estudiante">Estudiantes</Label>
                  <Select
                    id="filtro-estudiante"
                    value={filtros.estadoEstudiante}
                    onChange={(event) => setFiltro("estadoEstudiante", event.target.value)}
                    className="py-2"
                  >
                    <option value="activos">Solo activos</option>
                    <option value="todos">Activos e inactivos</option>
                  </Select>
                </div>
              ) : null}

              {filtrosVisibles.includes("estadoTutor") ? (
                <div>
                  <Label htmlFor="filtro-tutor">Tutores</Label>
                  <Select
                    id="filtro-tutor"
                    value={filtros.estadoTutor}
                    onChange={(event) => setFiltro("estadoTutor", event.target.value)}
                    className="py-2"
                  >
                    <option value="activos">Solo activos</option>
                    <option value="todos">Activos e inactivos</option>
                  </Select>
                </div>
              ) : null}
            </div>

            {documentoMeta.requiereCurso && data.cursos.length === 0 ? (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Este documento requiere un curso. Crea un curso para poder generarlo.
              </p>
            ) : null}
          </section>
        </aside>

        {/* Vista previa */}
        <div className="min-w-0 print:block">
          <div className="print-hidden mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={imprimir}
                disabled={loading || sinFilas}
                className={primaryButton}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Printer size={16} aria-hidden="true" />
                )}
                Imprimir / PDF
              </button>
              <button
                type="button"
                onClick={exportar}
                disabled={loading || sinFilas}
                className={secondaryButton}
              >
                <Download size={16} aria-hidden="true" />
                Exportar CSV
              </button>
            </div>
            <p className="text-xs text-gray-500">
              {documento.filas.length} fila(s) · A4 vertical ·{" "}
              <span className="font-medium">Guardar como PDF</span> en el diálogo de impresión.
            </p>
          </div>

          <article className="print-sheet print-area mx-auto w-full max-w-[820px] rounded-xl border border-gray-200 bg-white px-4 py-6 shadow-sm sm:px-8 sm:py-8">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-gray-900 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700">
                  NYM · Plataforma académica
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">{documento.titulo}</h2>
                <p className="mt-0.5 text-sm text-gray-500">{documento.periodo}</p>
              </div>
              <div className="text-right text-[11px] leading-relaxed text-gray-500">
                <p>
                  Emitido:{" "}
                  <span className="font-semibold text-gray-700">{fechaEmision}</span>
                </p>
                <p>
                  Umbral de aprobación:{" "}
                  <span className="font-semibold text-gray-700">{UMBRAL_APROBACION}</span>
                </p>
                <p className="mt-1 max-w-[180px] text-[10px] text-gray-400">
                  Documento generado automáticamente por el sistema.
                </p>
              </div>
            </header>

            {documento.id === "acta-curso" && documento.curso ? (
              <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                <div className="rounded border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold uppercase tracking-wide text-gray-400">Tutor</p>
                  <p className="mt-0.5 font-medium text-gray-800">{documento.detalle.tutor}</p>
                </div>
                <div className="rounded border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold uppercase tracking-wide text-gray-400">Créditos</p>
                  <p className="mt-0.5 font-medium text-gray-800">{documento.detalle.creditos}</p>
                </div>
                <div className="rounded border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold uppercase tracking-wide text-gray-400">Inscritos</p>
                  <p className="mt-0.5 font-medium text-gray-800">{documento.filas.length}</p>
                </div>
                <div className="rounded border border-gray-200 bg-gray-50 px-3 py-2">
                  <p className="font-semibold uppercase tracking-wide text-gray-400">Semestre</p>
                  <p className="mt-0.5 font-medium text-gray-800">
                    {documento.curso.semestre_curso}
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mt-5 overflow-x-auto">
              {loading ? (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-gray-200 py-12 text-sm text-gray-500">
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  Generando documento...
                </div>
              ) : sinFilas ? (
                <EmptyDocument requiereCurso={necesitaCurso} />
              ) : (
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-100 text-[10px] uppercase tracking-wide text-gray-600">
                      {documento.columnas.map((columna) => (
                        <th
                          key={columna.key}
                          scope="col"
                          className={`border border-gray-300 px-2 py-2 font-semibold ${
                            columna.align === "center" ? "text-center" : "text-left"
                          } ${columna.width || ""}`}
                        >
                          {columna.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {documento.filas.map((fila, index) => (
                      <tr
                        key={fila.numero ?? index}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50/60"}
                      >
                        {documento.columnas.map((columna) => {
                          const valor = fila[columna.key];
                          return (
                            <td
                              key={columna.key}
                              className={`border border-gray-300 px-2 py-1.5 align-top text-gray-700 ${
                                columna.align === "center" ? "text-center" : "text-left"
                              }`}
                            >
                              {columna.key === "estado" ? (
                                <EstadoChip value={valor} />
                              ) : columna.key === "resultado" ? (
                                <ResultadoChip value={valor} />
                              ) : (
                                (valor ?? "—")
                              )}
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
                    key={item.label}
                    className="rounded border border-gray-200 bg-gray-50 px-3 py-2 text-center"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                      {item.label}
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-gray-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {documento.id === "acta-curso" && !sinFilas ? (
              <div className="print-block mt-10 grid grid-cols-2 gap-10">
                <div className="text-center text-[11px] text-gray-600">
                  <div className="border-t border-gray-500 pt-1">Firma del tutor</div>
                </div>
                <div className="text-center text-[11px] text-gray-600">
                  <div className="border-t border-gray-500 pt-1">Coordinación académica</div>
                </div>
              </div>
            ) : null}

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-2 text-[10px] text-gray-400">
              <span>NYM · NicaparaNica</span>
              <span>{documento.titulo}</span>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}
