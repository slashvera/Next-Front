"use client";

import { useEffect, useMemo, useState } from "react";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { getCursos } from "@/api/cursos";
import { useI18n } from "@/i18n";

export default function TutorEstudiantesPage() {
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [search, setSearch] = useState("");
  const [cursoFilter, setCursoFilter] = useState("");
  const { t, formatNumber } = useI18n();

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, nRes, cRes] = await Promise.all([getMatriculas(), getNotas(), getCursos()]);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
        setCursos(cRes.data || []);
      } catch (err) {
        console.error("Error cargando estudiantes", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const notasByMatricula = useMemo(() => {
    const map = new Map();
    for (const n of notas) map.set(n.id_matricula, n);
    return map;
  }, [notas]);

  const rows = useMemo(() => {
    return matriculas
      .filter((m) => (cursoFilter ? String(m.id_curso) === String(cursoFilter) : true))
      .filter((m) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return [m.estudiante_nombre, m.estudiante_apellido, m.estudiante_correo, m.nombre_curso]
          .filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
      })
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula);
        const promedio = nota?.promedio ?? null;
        return { ...m, promedio };
      });
  }, [matriculas, cursoFilter, search, notasByMatricula]);

  const estadoLabel = (value) => {
    const key = `status.${String(value || "").toLowerCase()}`;
    const label = t(key);
    return label === key ? value : label;
  };

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t("tutor.students.title")}</h1>
        <p className="text-sm text-fg-subtle mt-1">{t("tutor.students.subtitle")}</p>
      </div>

      <div className="bg-surface rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label htmlFor="tutor-students-search" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.students.search")}</label>
          <input
            id="tutor-students-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("tutor.students.searchPlaceholder")}
            className="w-full rounded-lg border border-line-strong px-3 py-2"
          />
        </div>
        <div className="w-full md:w-72">
          <label htmlFor="tutor-students-course" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.students.course")}</label>
          <select
            id="tutor-students-course"
            value={cursoFilter}
            onChange={(e) => setCursoFilter(e.target.value)}
            className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface"
          >
            <option value="">{t("tutor.students.allCourses")}</option>
            {cursos.map((c) => (
              <option key={c.id_curso} value={c.id_curso}>{c.codigo_curso ? `${c.codigo_curso} - ` : ""}{c.nombre_curso}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow overflow-x-auto">
        {loading ? <div className="space-y-3 p-6" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /></div> : rows.length === 0 ? <p className="p-6 text-fg-subtle">{t("tutor.students.noData")}</p> : (
          <table className="min-w-full text-sm">
            <caption className="sr-only">{t("tutor.students.title")}</caption>
            <thead className="bg-surface-muted text-fg-muted">
              <tr>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.students.student")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.students.email")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.students.course")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.students.semester")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.students.state")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.students.average")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id_matricula} className="border-t">
                  <td className="px-4 py-3 font-medium text-fg">{r.estudiante_nombre} {r.estudiante_apellido}</td>
                  <td className="px-4 py-3">{r.estudiante_correo || t("common.notAvailable")}</td>
                  <td className="px-4 py-3">{r.nombre_curso}</td>
                  <td className="px-4 py-3">{r.semestre}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${String(r.estado).toUpperCase() === "ACTIVA" ? "bg-green-100 text-green-700" : "bg-surface-muted text-fg-muted"}`}>
                      {estadoLabel(r.estado)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {r.promedio === null || r.promedio === undefined
                      ? <span className="text-amber-600">{t("tutor.students.noGrade")}</span>
                      : formatNumber(r.promedio, { maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
