"use client";

import { useEffect, useMemo, useState } from "react";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { getCursos } from "@/api/cursos";
import { getStudents } from "@/api/students";
import { getTutors } from "@/api/tutors";
import { useNotify } from "@/hooks/useNotify";

const UMBRAL_APROBACION = 60;

const GENERO_ES = {
  Male: "Masculino",
  Female: "Femenino",
  Other: "Otro",
};

function promedio(valores) {
  if (!valores.length) return null;
  return valores.reduce((suma, valor) => suma + valor, 0) / valores.length;
}

function formato(valor) {
  return valor === null || valor === undefined ? "—" : Number(valor).toFixed(2);
}

function descargarCsv(nombreArchivo, filas) {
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

function KpiCard({ title, value, caption, tone = "blue" }) {
  const tonos = {
    blue: "bg-blue-600 text-white",
    green: "bg-emerald-600 text-white",
    amber: "bg-amber-500 text-white",
    red: "bg-red-600 text-white",
  };
  return (
    <div className={`rounded-xl p-5 shadow ${tonos[tone] || tonos.blue}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{title}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      {caption && <p className="mt-1 text-xs opacity-80">{caption}</p>}
    </div>
  );
}

export default function AdminReportsPage() {
  const notify = useNotify();
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [tutores, setTutores] = useState([]);
  const [yearFilter, setYearFilter] = useState("");
  const [semestreFilter, setSemestreFilter] = useState("");

  useEffect(() => {
    let active = true;

    const cargar = async () => {
      try {
        setLoading(true);
        const [matRes, notaRes, cursoRes, stdRes, tutRes] = await Promise.all([
          getMatriculas(),
          getNotas(),
          getCursos(),
          getStudents(),
          getTutors(),
        ]);
        if (!active) return;
        setMatriculas(matRes.data || []);
        setNotas(notaRes.data || []);
        setCursos(cursoRes.data || []);
        setEstudiantes(stdRes.data || []);
        setTutores(tutRes.data || []);
      } catch (error) {
        console.error("Error cargando reportes:", error.response?.data || error);
        if (active) notify.error("No se pudieron cargar los datos del reporte.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void cargar();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const years = useMemo(() => {
    const valores = new Set();
    cursos.forEach((c) => c.year_curso && valores.add(String(c.year_curso)));
    matriculas.forEach((m) => m.curso_year && valores.add(String(m.curso_year)));
    return [...valores].sort((a, b) => Number(b) - Number(a));
  }, [cursos, matriculas]);

  const notasByMatricula = useMemo(() => {
    const mapa = new Map();
    notas.forEach((nota) => mapa.set(nota.id_matricula, nota));
    return mapa;
  }, [notas]);

  const tutoresById = useMemo(() => {
    const mapa = new Map();
    tutores.forEach((tutor) => mapa.set(tutor.id_tutor, tutor));
    return mapa;
  }, [tutores]);

  const matriculasFiltradas = useMemo(() => {
    return matriculas.filter((m) => {
      if (yearFilter && String(m.curso_year) !== String(yearFilter)) return false;
      if (semestreFilter && String(m.semestre) !== String(semestreFilter)) return false;
      return true;
    });
  }, [matriculas, yearFilter, semestreFilter]);

  const activas = useMemo(
    () => matriculasFiltradas.filter((m) => String(m.estado).toUpperCase() === "ACTIVA"),
    [matriculasFiltradas]
  );

  const inactivas = matriculasFiltradas.length - activas.length;

  const cursosFiltrados = useMemo(() => {
    return cursos.filter((c) => !yearFilter || String(c.year_curso) === String(yearFilter));
  }, [cursos, yearFilter]);

  const rendimientoPorCurso = useMemo(() => {
    return cursosFiltrados.map((curso) => {
      const delCurso = matriculasFiltradas.filter((m) => m.id_curso === curso.id_curso);
      const activasCurso = delCurso.filter((m) => String(m.estado).toUpperCase() === "ACTIVA");

      const promedios = activasCurso
        .map((m) => notasByMatricula.get(m.id_matricula)?.promedio)
        .filter((valor) => valor !== null && valor !== undefined)
        .map(Number);

      const aprobados = promedios.filter((valor) => valor >= UMBRAL_APROBACION).length;
      const reprobados = promedios.filter((valor) => valor < UMBRAL_APROBACION).length;
      const tutor = curso.id_tutor ? tutoresById.get(curso.id_tutor) : null;

      return {
        id_curso: curso.id_curso,
        codigo: curso.codigo_curso,
        nombre: curso.nombre_curso,
        year: curso.year_curso,
        semestre: curso.semestre_curso,
        creditos: curso.creditos_curso,
        tutor: tutor ? `${tutor.first_name} ${tutor.last_name}`.trim() : "—",
        activas: activasCurso.length,
        inactivas: delCurso.length - activasCurso.length,
        total: delCurso.length,
        promedio: promedio(promedios),
        aprobados,
        reprobados,
        sinNota: activasCurso.length - promedios.length,
      };
    });
  }, [cursosFiltrados, matriculasFiltradas, notasByMatricula, tutoresById]);

  const estudiantesEnRiesgo = useMemo(() => {
    return activas
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula);
        const valor = nota?.promedio;
        if (valor === null || valor === undefined) return null;
        return {
          id_matricula: m.id_matricula,
          estudiante: `${m.estudiante_nombre || ""} ${m.estudiante_apellido || ""}`.trim(),
          correo: m.estudiante_correo || "—",
          curso: m.nombre_curso,
          codigo: m.curso_codigo,
          promedio: Number(valor),
        };
      })
      .filter((fila) => fila && fila.promedio < UMBRAL_APROBACION)
      .sort((a, b) => a.promedio - b.promedio);
  }, [activas, notasByMatricula]);

  const promediosActivas = useMemo(
    () =>
      activas
        .map((m) => notasByMatricula.get(m.id_matricula)?.promedio)
        .filter((valor) => valor !== null && valor !== undefined)
        .map(Number),
    [activas, notasByMatricula]
  );

  const aprobadosTotal = promediosActivas.filter((v) => v >= UMBRAL_APROBACION).length;
  const reprobadosTotal = promediosActivas.filter((v) => v < UMBRAL_APROBACION).length;

  const distribucionGenero = useMemo(() => {
    const conteo = new Map();
    estudiantes.forEach((estudiante) => {
      const clave = GENERO_ES[estudiante.gender_display] || estudiante.gender_display || "Sin dato";
      conteo.set(clave, (conteo.get(clave) || 0) + 1);
    });
    return [...conteo.entries()].sort((a, b) => b[1] - a[1]);
  }, [estudiantes]);

  const totalEstudiantesGenero = distribucionGenero.reduce((suma, [, n]) => suma + n, 0);

  const exportarRendimiento = () => {
    descargarCsv("reporte-rendimiento-por-curso.csv", [
      ["Código", "Curso", "Año", "Semestre", "Créditos", "Tutor", "Activas", "Inactivas", "Total", "Promedio", "Aprobados", "Reprobados", "Sin notas"],
      ...rendimientoPorCurso.map((fila) => [
        fila.codigo,
        fila.nombre,
        fila.year,
        fila.semestre,
        fila.creditos,
        fila.tutor,
        fila.activas,
        fila.inactivas,
        fila.total,
        formato(fila.promedio),
        fila.aprobados,
        fila.reprobados,
        fila.sinNota,
      ]),
    ]);
    notify.success("Reporte de rendimiento exportado.");
  };

  const exportarRiesgo = () => {
    descargarCsv("reporte-estudiantes-en-riesgo.csv", [
      ["Estudiante", "Correo", "Curso", "Código", "Promedio"],
      ...estudiantesEnRiesgo.map((fila) => [
        fila.estudiante,
        fila.correo,
        fila.curso,
        fila.codigo,
        formato(fila.promedio),
      ]),
    ]);
    notify.success("Reporte de estudiantes en riesgo exportado.");
  };

  if (loading) {
    return <p className="p-6 text-gray-500">Cargando reportes...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reportes académicos</h1>
          <p className="text-sm text-gray-500">
            Resumen de matrículas y rendimiento. Umbral de aprobación: {UMBRAL_APROBACION}.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="filtro-year" className="mb-1 block text-xs font-semibold uppercase text-gray-500">Año</label>
            <select
              id="filtro-year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-semestre" className="mb-1 block text-xs font-semibold uppercase text-gray-500">Semestre</label>
            <select
              id="filtro-semestre"
              value={semestreFilter}
              onChange={(e) => setSemestreFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Matrículas activas"
          value={activas.length}
          caption={`${inactivas} inactiva(s) en el periodo`}
          tone="green"
        />
        <KpiCard
          title="Estudiantes"
          value={estudiantes.length}
          caption={`${estudiantes.filter((e) => e.is_active).length} activos`}
        />
        <KpiCard
          title="Tutores activos"
          value={tutores.filter((t) => t.is_active).length}
          caption={`${tutores.length} registrados`}
        />
        <KpiCard
          title="Promedio general"
          value={formato(promedio(promediosActivas))}
          caption={`${aprobadosTotal} aprobado(s) · ${reprobadosTotal} reprobado(s)`}
          tone={reprobadosTotal > 0 ? "amber" : "blue"}
        />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <div>
            <h2 className="font-semibold text-gray-800">Rendimiento por curso</h2>
            <p className="text-xs text-gray-500">{rendimientoPorCurso.length} curso(s) en el periodo seleccionado.</p>
          </div>
          <button
            type="button"
            onClick={exportarRendimiento}
            disabled={rendimientoPorCurso.length === 0}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Exportar CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-3">Código</th>
                <th scope="col" className="px-4 py-3">Curso</th>
                <th scope="col" className="px-4 py-3">Tutor</th>
                <th scope="col" className="px-4 py-3 text-right">Activas</th>
                <th scope="col" className="px-4 py-3 text-right">Inactivas</th>
                <th scope="col" className="px-4 py-3 text-right">Promedio</th>
                <th scope="col" className="px-4 py-3 text-right">Aprobados</th>
                <th scope="col" className="px-4 py-3 text-right">Reprobados</th>
                <th scope="col" className="px-4 py-3 text-right">Sin notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rendimientoPorCurso.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-4 py-6 text-center text-gray-500">No hay cursos para los filtros seleccionados.</td>
                </tr>
              ) : (
                rendimientoPorCurso.map((fila) => (
                  <tr key={fila.id_curso} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-blue-600">{fila.codigo}</td>
                    <td className="px-4 py-3 text-gray-700">{fila.nombre}</td>
                    <td className="px-4 py-3 text-gray-600">{fila.tutor}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{fila.activas}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{fila.inactivas}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">{formato(fila.promedio)}</td>
                    <td className="px-4 py-3 text-right text-emerald-700">{fila.aprobados}</td>
                    <td className="px-4 py-3 text-right text-red-600">{fila.reprobados}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{fila.sinNota}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <div>
            <h2 className="font-semibold text-gray-800">Estudiantes en riesgo</h2>
            <p className="text-xs text-gray-500">
              Matrículas activas con promedio menor a {UMBRAL_APROBACION}.
            </p>
          </div>
          <button
            type="button"
            onClick={exportarRiesgo}
            disabled={estudiantesEnRiesgo.length === 0}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Exportar CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-3">Estudiante</th>
                <th scope="col" className="px-4 py-3">Correo</th>
                <th scope="col" className="px-4 py-3">Curso</th>
                <th scope="col" className="px-4 py-3 text-right">Promedio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {estudiantesEnRiesgo.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                    Ningún estudiante activo está por debajo del umbral.
                  </td>
                </tr>
              ) : (
                estudiantesEnRiesgo.map((fila) => (
                  <tr key={fila.id_matricula} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700">{fila.estudiante}</td>
                    <td className="px-4 py-3 text-gray-500">{fila.correo}</td>
                    <td className="px-4 py-3 text-gray-700">{fila.curso}</td>
                    <td className="px-4 py-3 text-right font-semibold text-red-600">{formato(fila.promedio)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-gray-800">Estudiantes por género</h2>
        <p className="text-xs text-gray-500">{totalEstudiantesGenero} estudiante(s) registrados.</p>

        <div className="mt-4 space-y-3">
          {distribucionGenero.length === 0 ? (
            <p className="text-sm text-gray-500">Sin datos de género.</p>
          ) : (
            distribucionGenero.map(([genero, cantidad]) => {
              const porcentaje = totalEstudiantesGenero ? (cantidad / totalEstudiantesGenero) * 100 : 0;
              return (
                <div key={genero}>
                  <div className="flex items-center justify-between text-sm text-gray-700">
                    <span>{genero}</span>
                    <span className="font-semibold">{cantidad} ({porcentaje.toFixed(1)}%)</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className="h-2 rounded-full bg-blue-600" style={{ width: `${porcentaje}%` }} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
