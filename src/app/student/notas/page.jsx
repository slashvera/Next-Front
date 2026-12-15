"use client";

import { useEffect, useMemo, useState } from "react";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { useI18n } from "@/i18n";

const PASSING_AVERAGE = 60;

function statusFromNota(nota) {
  if (!nota) return { key: "status.pendiente", cls: "bg-amber-100 text-amber-700" };
  const vals = [nota.parcial_1, nota.parcial_2, nota.examen_final].filter((v) => v !== null && v !== undefined);
  if (vals.length === 0) return { key: "status.pendiente", cls: "bg-amber-100 text-amber-700" };
  const avg = vals.reduce((a, b) => a + Number(b), 0) / vals.length;
  if (avg >= PASSING_AVERAGE) return { key: "status.aprobado", cls: "bg-green-100 text-green-700" };
  return { key: "status.reprobado", cls: "bg-red-100 text-red-700" };
}

export default function StudentNotasPage() {
  const { t, formatNumber } = useI18n();
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [search, setSearch] = useState("");
  const [semFilter, setSemFilter] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, nRes] = await Promise.all([getMatriculas(), getNotas()]);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando notas", err);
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
      .filter((m) => {
        const q = search.trim().toLowerCase();
        if (q && ![m.nombre_curso, m.curso_codigo].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (semFilter && String(m.semestre) !== String(semFilter)) return false;
        return true;
      })
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula) || null;
        const st = statusFromNota(nota);
        return { ...m, nota, st };
      });
  }, [matriculas, notasByMatricula, search, semFilter]);

  const promedioGeneral = useMemo(() => {
    const vals = rows.map((r) => r.nota?.promedio).filter((v) => v !== null && v !== undefined);
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + Number(b), 0) / vals.length;
  }, [rows]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("student.grades.title")}</h1>
          <p className="text-sm text-fg-muted mt-1">{t("student.grades.subtitle", { umbral: PASSING_AVERAGE })}</p>
        </div>
        <div className="bg-surface rounded-xl shadow px-4 py-3">
          <p className="text-xs text-fg-subtle">{t("student.grades.average")}</p>
          <p className="text-2xl font-bold text-fg">
            {promedioGeneral === null
              ? t("common.notAvailable")
              : formatNumber(promedioGeneral, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label htmlFor="student-grades-search" className="block text-sm font-medium text-fg-muted mb-1">{t("student.grades.search")}</label>
          <input id="student-grades-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("student.grades.searchPlaceholder")} className="w-full rounded-lg border border-line-strong px-3 py-2" />
        </div>
        <div className="w-full md:w-44">
          <label htmlFor="student-grades-semester" className="block text-sm font-medium text-fg-muted mb-1">{t("student.grades.semester")}</label>
          <select id="student-grades-semester" value={semFilter} onChange={(e) => setSemFilter(e.target.value)} className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface">
            <option value="">{t("common.all")}</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow overflow-x-auto">
        {loading ? <div className="space-y-3 p-6" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /></div> : rows.length === 0 ? <p className="p-6 text-fg-muted">{t("student.grades.noData")}</p> : (
          <table className="min-w-full text-sm">
            <caption className="sr-only">{t("student.grades.title")}</caption>
            <thead className="bg-surface-muted text-fg-muted">
              <tr>
                <th scope="col" className="text-left px-4 py-3">{t("student.courses.code")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.course")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.semester")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.p1")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.p2")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.final")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.averageShort")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("student.grades.result")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id_matricula} className="border-t">
                  <td className="px-4 py-3 font-medium text-fg">{r.curso_codigo || t("common.notAvailable")}</td>
                  <td className="px-4 py-3">{r.nombre_curso}</td>
                  <td className="px-4 py-3">{formatNumber(r.semestre)}</td>
                  <td className="px-4 py-3">{r.nota?.parcial_1 ?? t("common.notAvailable")}</td>
                  <td className="px-4 py-3">{r.nota?.parcial_2 ?? t("common.notAvailable")}</td>
                  <td className="px-4 py-3">{r.nota?.examen_final ?? t("common.notAvailable")}</td>
                  <td className="px-4 py-3 font-medium">{r.nota?.promedio ?? t("common.notAvailable")}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${r.st.cls}`}>{t(r.st.key)}</span>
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
