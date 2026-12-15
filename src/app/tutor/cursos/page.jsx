"use client";

import { useEffect, useMemo, useState } from "react";
import { getCursos } from "@/api/cursos";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { useI18n } from "@/i18n";

export default function TutorCursosPage() {
  const [loading, setLoading] = useState(true);
  const [cursos, setCursos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");
  const { t, formatNumber } = useI18n();

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, mRes, nRes] = await Promise.all([getCursos(), getMatriculas(), getNotas()]);
        setCursos(cRes.data || []);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando cursos del tutor", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const rows = useMemo(() => {
    return cursos
      .map((c) => {
        const mats = matriculas.filter((m) => m.id_curso === c.id_curso);
        const matIds = new Set(mats.map((m) => m.id_matricula));
        const notasCurso = notas.filter((n) => matIds.has(n.id_matricula));
        return { ...c, estudiantes: mats.length, notasRegistradas: notasCurso.length, pendientes: Math.max(mats.length - notasCurso.length, 0) };
      })
      .filter((c) => {
        const q = search.trim().toLowerCase();
        if (q && ![c.codigo_curso, c.nombre_curso].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (yearFilter && String(c.year_curso) !== String(yearFilter)) return false;
        if (semFilter && String(c.semestre_curso) !== String(semFilter)) return false;
        return true;
      });
  }, [cursos, matriculas, notas, search, yearFilter, semFilter]);

  const years = [...new Set(cursos.map((c) => c.year_curso).filter(Boolean))].sort((a,b)=>b-a);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t("tutor.courses.title")}</h1>
        <p className="text-sm text-fg-subtle mt-1">{t("tutor.courses.subtitle")}</p>
      </div>

      <div className="bg-surface rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label htmlFor="tutor-courses-search" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.courses.search")}</label>
          <input
            id="tutor-courses-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("tutor.courses.searchPlaceholder")}
            className="w-full rounded-lg border border-line-strong px-3 py-2"
          />
        </div>
        <div className="w-full md:w-44">
          <label htmlFor="tutor-courses-year" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.courses.year")}</label>
          <select
            id="tutor-courses-year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface"
          >
            <option value="">{t("common.all")}</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="w-full md:w-44">
          <label htmlFor="tutor-courses-semester" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.courses.semester")}</label>
          <select
            id="tutor-courses-semester"
            value={semFilter}
            onChange={(e) => setSemFilter(e.target.value)}
            className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface"
          >
            <option value="">{t("common.all")}</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow overflow-x-auto">
        {loading ? <div className="space-y-3 p-6" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /></div> : rows.length === 0 ? <p className="p-6 text-fg-subtle">{t("tutor.courses.noData")}</p> : (
          <table className="min-w-full text-sm">
            <caption className="sr-only">{t("tutor.courses.title")}</caption>
            <thead className="bg-surface-muted text-fg-muted">
              <tr>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.code")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.course")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.year")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.semester")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.credits")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.students")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.courses.pending")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id_curso} className="border-t">
                  <td className="px-4 py-3 font-medium text-fg">{c.codigo_curso || t("common.notAvailable")}</td>
                  <td className="px-4 py-3">{c.nombre_curso}</td>
                  <td className="px-4 py-3">{c.year_curso}</td>
                  <td className="px-4 py-3">{c.semestre_curso}</td>
                  <td className="px-4 py-3">{formatNumber(c.creditos_curso)}</td>
                  <td className="px-4 py-3">{formatNumber(c.estudiantes)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${c.pendientes > 0 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                      {formatNumber(c.pendientes)}
                    </span>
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
