"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getMatriculas, createMatricula } from "@/api/matriculas";
import { getCursos } from "@/api/cursos";
import { getNotas } from "@/api/notas";
import { getMyStudent } from "@/api/students";
import { useNotify } from "@/hooks/useNotify";
import { useI18n } from "@/i18n";

export default function CursosPage() {
  const notify = useNotify();
  const { t, formatNumber } = useI18n();
  const [tab, setTab] = useState("mis");
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [notas, setNotas] = useState([]);
  const [me, setMe] = useState(null);
  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogYear, setCatalogYear] = useState("");
  const [catalogSem, setCatalogSem] = useState("");
  const [enrollingId, setEnrollingId] = useState(null);

  const reloadData = async () => {
    setLoading(true);
    try {
      const [mRes, cRes, nRes, meRes] = await Promise.all([getMatriculas(), getCursos(), getNotas(), getMyStudent()]);
      setMatriculas(mRes.data || []);
      setCursos(cRes.data || []);
      setNotas(nRes.data || []);
      setMe(meRes.data || null);
    } catch (err) {
      console.error("Error cargando cursos", err);
      notify.error(t("errors.load"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const [mRes, cRes, nRes, meRes] = await Promise.all([getMatriculas(), getCursos(), getNotas(), getMyStudent()]);
        if (!mounted) return;
        setMatriculas(mRes.data || []);
        setCursos(cRes.data || []);
        setNotas(nRes.data || []);
        setMe(meRes.data || null);
      } catch (err) {
        console.error("Error cargando cursos", err);
        if (mounted) notify.error(t("errors.load"));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => { mounted = false; };
  }, [notify, t]);

  const notasByMatricula = useMemo(() => {
    const map = new Map();
    for (const n of notas) map.set(n.id_matricula, n);
    return map;
  }, [notas]);

  const misCursos = useMemo(() => {
    return matriculas
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula);
        return { ...m, promedio: nota?.promedio ?? null };
      })
      .filter((m) => {
        const q = search.trim().toLowerCase();
        if (q && ![m.nombre_curso, m.curso_codigo, m.profesor_nombre].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (estadoFilter && String(m.estado).toUpperCase() !== estadoFilter) return false;
        if (semFilter && String(m.semestre) !== String(semFilter)) return false;
        return true;
      });
  }, [matriculas, notasByMatricula, search, estadoFilter, semFilter]);

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        matriculas
          .filter((m) => String(m.estado).toUpperCase() === "ACTIVA")
          .map((m) => m.id_curso)
      ),
    [matriculas]
  );

  const catalogo = useMemo(() => {
    return cursos
      .filter((c) => !enrolledCourseIds.has(c.id_curso))
      .filter((c) => {
        const q = catalogSearch.trim().toLowerCase();
        if (q && ![c.nombre_curso, c.codigo_curso].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (catalogYear && String(c.year_curso) !== String(catalogYear)) return false;
        if (catalogSem && String(c.semestre_curso) !== String(catalogSem)) return false;
        return true;
      });
  }, [cursos, enrolledCourseIds, catalogSearch, catalogYear, catalogSem]);

  const years = [...new Set(cursos.map((c) => c.year_curso).filter(Boolean))].sort((a, b) => b - a);

  const handleEnroll = async (curso) => {
    if (!me?.id_std) {
      notify.error(t("student.courses.noProfile"));
      return;
    }
    const semestre = curso.semestre_curso || 1;
    const ok = window.confirm(t("student.courses.confirmEnroll", { course: curso.nombre_curso, semester: semestre }));
    if (!ok) return;
    setEnrollingId(curso.id_curso);
    try {
      const res = await createMatricula({ id_std: me.id_std, id_curso: curso.id_curso, semestre, estado: "ACTIVA" });
      notify.success(res.status === 200 ? t("student.courses.reactivated") : t("student.courses.enrolled"));
      setTab("mis");
      await reloadData();
    } catch (err) {
      console.error("Error al inscribirse", err);
      const detail = err?.response?.data;
      const msg = typeof detail === "string" ? detail : detail ? Object.values(detail).flat().join(" ") : null;
      notify.error(msg || t("student.courses.enrollError"));
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t("student.courses.title")}</h1>
        <p className="text-sm text-fg-muted mt-1">{t("student.courses.subtitle")}</p>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={() => setTab("mis")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "mis" ? "bg-green-600 text-white" : "bg-surface border text-fg-muted"}`}>{t("student.courses.mine")}</button>
        <button type="button" onClick={() => setTab("catalogo")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "catalogo" ? "bg-green-600 text-white" : "bg-surface border text-fg-muted"}`}>{t("student.courses.catalog")}</button>
      </div>

      {tab === "mis" ? (
        <>
          <div className="bg-surface rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
            <div className="flex-1">
              <label htmlFor="student-courses-search" className="block text-sm font-medium text-fg-muted mb-1">{t("student.courses.search")}</label>
              <input id="student-courses-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("student.courses.searchMine")} className="w-full rounded-lg border border-line-strong px-3 py-2" />
            </div>
            <div className="w-full md:w-44">
              <label htmlFor="student-courses-status" className="block text-sm font-medium text-fg-muted mb-1">{t("student.courses.status")}</label>
              <select id="student-courses-status" value={estadoFilter} onChange={(e) => setEstadoFilter(e.target.value)} className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface">
                <option value="">{t("common.all")}</option>
                <option value="ACTIVA">{t("status.activa")}</option>
                <option value="INACTIVA">{t("status.inactiva")}</option>
              </select>
            </div>
            <div className="w-full md:w-36">
              <label htmlFor="student-courses-semester" className="block text-sm font-medium text-fg-muted mb-1">{t("student.courses.semester")}</label>
              <select id="student-courses-semester" value={semFilter} onChange={(e) => setSemFilter(e.target.value)} className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface">
                <option value="">{t("common.all")}</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
            </div>
          </div>

          <div className="bg-surface rounded-xl shadow overflow-x-auto">
            {loading ? <div className="space-y-3 p-6" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /></div> : misCursos.length === 0 ? <p className="p-6 text-fg-muted">{t("student.courses.noCourses")}</p> : (
              <table className="min-w-full text-sm">
                <caption className="sr-only">{t("student.courses.mine")}</caption>
                <thead className="bg-surface-muted text-fg-muted">
                  <tr>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.code")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.course")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.teacher")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.year")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.semester")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.credits")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.status")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.grades.averageShort")}</th>
                  </tr>
                </thead>
                <tbody>
                  {misCursos.map((m) => (
                    <tr key={m.id_matricula} className="border-t">
                      <td className="px-4 py-3 font-medium text-fg">{m.curso_codigo || t("common.notAvailable")}</td>
                      <td className="px-4 py-3">{m.nombre_curso}</td>
                      <td className="px-4 py-3">{m.profesor_nombre || t("student.dashboard.noTeacher")}</td>
                      <td className="px-4 py-3">{m.curso_year === null || m.curso_year === undefined ? t("common.notAvailable") : formatNumber(m.curso_year)}</td>
                      <td className="px-4 py-3">{formatNumber(m.semestre)}</td>
                      <td className="px-4 py-3">{m.curso_creditos === null || m.curso_creditos === undefined ? t("common.notAvailable") : formatNumber(m.curso_creditos)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs ${String(m.estado).toUpperCase() === "ACTIVA" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                          {String(m.estado).toUpperCase() === "ACTIVA" ? t("status.activa") : t("status.inactiva")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {m.promedio === null || m.promedio === undefined
                          ? <span className="text-amber-600">{t("status.pendiente")}</span>
                          : formatNumber(m.promedio)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="bg-surface rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
            <div className="flex-1">
              <label htmlFor="student-catalog-search" className="block text-sm font-medium text-fg-muted mb-1">{t("student.courses.search")}</label>
              <input id="student-catalog-search" value={catalogSearch} onChange={(e) => setCatalogSearch(e.target.value)} placeholder={t("student.courses.searchCatalog")} className="w-full rounded-lg border border-line-strong px-3 py-2" />
            </div>
            <div className="w-full md:w-44">
              <label htmlFor="student-catalog-year" className="block text-sm font-medium text-fg-muted mb-1">{t("student.courses.year")}</label>
              <select id="student-catalog-year" value={catalogYear} onChange={(e) => setCatalogYear(e.target.value)} className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface">
                <option value="">{t("common.all")}</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="w-full md:w-36">
              <label htmlFor="student-catalog-semester" className="block text-sm font-medium text-fg-muted mb-1">{t("student.courses.semester")}</label>
              <select id="student-catalog-semester" value={catalogSem} onChange={(e) => setCatalogSem(e.target.value)} className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface">
                <option value="">{t("common.all")}</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
            </div>
          </div>

          <div className="bg-surface rounded-xl shadow overflow-x-auto">
            {loading ? <div className="space-y-3 p-6" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /></div> : catalogo.length === 0 ? <p className="p-6 text-fg-muted">{t("student.courses.noCatalog")}</p> : (
              <table className="min-w-full text-sm">
                <caption className="sr-only">{t("student.courses.catalog")}</caption>
                <thead className="bg-surface-muted text-fg-muted">
                  <tr>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.code")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.course")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.year")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.semester")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.credits")}</th>
                    <th scope="col" className="text-left px-4 py-3">{t("student.courses.action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogo.map((c) => (
                    <tr key={c.id_curso} className="border-t">
                      <td className="px-4 py-3 font-medium text-fg">{c.codigo_curso || t("common.notAvailable")}</td>
                      <td className="px-4 py-3">{c.nombre_curso}</td>
                      <td className="px-4 py-3">{formatNumber(c.year_curso)}</td>
                      <td className="px-4 py-3">{formatNumber(c.semestre_curso)}</td>
                      <td className="px-4 py-3">{formatNumber(c.creditos_curso)}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleEnroll(c)}
                          disabled={enrollingId === c.id_curso}
                          className="px-3 py-1.5 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                        >
                          {enrollingId === c.id_curso ? t("student.courses.enrolling") : t("student.courses.enroll")}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
