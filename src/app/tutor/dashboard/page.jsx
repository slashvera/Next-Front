"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCursos } from "@/api/cursos";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { useI18n } from "@/i18n";

function StatCard({ title, value, hint }) {
  return (
    <div className="bg-surface rounded-xl shadow p-5">
      <p className="text-sm text-fg-subtle">{title}</p>
      <p className="text-3xl font-bold text-fg mt-2">{value}</p>
      {hint ? <p className="text-xs text-fg-subtle mt-2">{hint}</p> : null}
    </div>
  );
}

export default function TeacherDashboard() {
  const [loading, setLoading] = useState(true);
  const [cursos, setCursos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const { t, formatNumber } = useI18n();

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, mRes, nRes] = await Promise.all([getCursos(), getMatriculas(), getNotas()]);
        setCursos(cRes.data || []);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando dashboard tutor", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const notasByMatricula = useMemo(() => new Set(notas.map((n) => n.id_matricula)), [notas]);

  const pendientes = useMemo(() => matriculas.filter((m) => !notasByMatricula.has(m.id_matricula)), [matriculas, notasByMatricula]);

  const cursosResumen = useMemo(() => {
    return cursos.map((c) => {
      const mats = matriculas.filter((m) => m.id_curso === c.id_curso);
      const pend = mats.filter((m) => !notasByMatricula.has(m.id_matricula)).length;
      return { ...c, estudiantes: mats.length, pendientes: pend };
    });
  }, [cursos, matriculas, notasByMatricula]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("tutor.dashboard.title")}</h1>
        <p className="text-sm text-fg-subtle mt-1">{t("tutor.dashboard.subtitle")}</p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={t("tutor.dashboard.courses")}
          value={loading ? "..." : formatNumber(cursos.length)}
          hint={t("tutor.dashboard.coursesHint")}
        />
        <StatCard
          title={t("tutor.dashboard.students")}
          value={loading ? "..." : formatNumber(matriculas.length)}
          hint={t("tutor.dashboard.studentsHint")}
        />
        <StatCard
          title={t("tutor.dashboard.grades")}
          value={loading ? "..." : formatNumber(notas.length)}
          hint={t("tutor.dashboard.gradesHint")}
        />
        <StatCard
          title={t("tutor.dashboard.pending")}
          value={loading ? "..." : formatNumber(pendientes.length)}
          hint={t("tutor.dashboard.pendingHint")}
        />
      </section>

      <section className="bg-surface p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("tutor.dashboard.myCourses")}</h2>
          <Link href="/tutor/cursos" className="text-sm text-purple-700 hover:underline">{t("common.viewAll")}</Link>
        </div>
        {loading ? <div className="space-y-3" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-5/6" /></div> : cursosResumen.length === 0 ? <p className="text-fg-subtle">{t("tutor.dashboard.noCourses")}</p> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <caption className="sr-only">{t("tutor.dashboard.myCourses")}</caption>
              <thead className="bg-surface-muted text-fg-muted">
                <tr>
                  <th scope="col" className="text-left px-4 py-3">{t("tutor.dashboard.course")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("tutor.dashboard.year")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("tutor.dashboard.semester")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("tutor.dashboard.studentsShort")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("tutor.dashboard.pendingShort")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("tutor.dashboard.action")}</th>
                </tr>
              </thead>
              <tbody>
                {cursosResumen.map((c) => (
                  <tr key={c.id_curso} className="border-t">
                    <td className="px-4 py-3 font-medium text-fg">{c.nombre_curso}</td>
                    <td className="px-4 py-3">{c.year_curso}</td>
                    <td className="px-4 py-3">{c.semestre_curso}</td>
                    <td className="px-4 py-3">{formatNumber(c.estudiantes)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs ${c.pendientes > 0 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>{formatNumber(c.pendientes)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/tutor/notas?curso=${c.id_curso}`} className="text-purple-700 hover:underline">{t("tutor.dashboard.grade")}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-surface p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("tutor.dashboard.pendingTitle")}</h2>
          <Link href="/tutor/notas" className="text-sm text-purple-700 hover:underline">{t("tutor.dashboard.goGrades")}</Link>
        </div>
        {loading ? <div className="space-y-3" aria-busy="true"><div className="skeleton h-4 w-2/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-4 w-3/5" /></div> : pendientes.length === 0 ? <p className="text-fg-subtle">{t("tutor.dashboard.noPending")}</p> : (
          <ul className="divide-y">
            {pendientes.slice(0, 6).map((m) => (
              <li key={m.id_matricula} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-fg">{m.estudiante_nombre} {m.estudiante_apellido}</p>
                  <p className="text-sm text-fg-subtle">
                    {m.nombre_curso} · {t("tutor.dashboard.semesterLabel")} {m.semestre}
                  </p>
                </div>
                <Link href={`/tutor/notas?curso=${m.id_curso}`} className="text-sm text-purple-700 hover:underline">{t("tutor.dashboard.grade")}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
