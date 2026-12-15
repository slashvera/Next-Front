"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { useI18n } from "@/i18n";

function StatCard({ title, value, hint, tone = "bg-green-500" }) {
  return (
    <div className="bg-surface rounded-xl shadow p-5">
      <p className="text-sm text-fg-muted">{title}</p>
      <p className="text-3xl font-bold text-fg mt-2">{value}</p>
      {hint ? <p className="text-xs text-fg-subtle mt-2">{hint}</p> : null}
      <div className={`mt-3 h-1.5 w-12 rounded-full ${tone}`} />
    </div>
  );
}

export default function Home() {
  const { t, formatNumber } = useI18n();
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, nRes] = await Promise.all([getMatriculas(), getNotas()]);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando dashboard estudiante", err);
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

  const rows = useMemo(() => matriculas.map((m) => {
    const nota = notasByMatricula.get(m.id_matricula);
    const avg = nota?.promedio ?? null;
    return { ...m, nota, avg };
  }), [matriculas, notasByMatricula]);

  const activas = rows.filter((r) => String(r.estado).toUpperCase() === "ACTIVA");
  const promedios = rows.map((r) => r.avg).filter((v) => v !== null && v !== undefined).map(Number);
  const promedioGeneral = promedios.length ? (promedios.reduce((a, b) => a + b, 0) / promedios.length).toFixed(2) : null;
  const pendientes = rows.filter((r) => r.avg === null || r.avg === undefined);
  const creditos = activas.reduce((sum, r) => sum + Number(r.curso_creditos || 0), 0);

  const promedioLabel = promedioGeneral === null
    ? t("common.notAvailable")
    : formatNumber(promedioGeneral, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("student.dashboard.title")}</h1>
        <p className="text-sm text-fg-muted mt-1">{t("student.dashboard.subtitle")}</p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={t("student.dashboard.courses")}
          value={loading ? "..." : formatNumber(activas.length)}
          hint={t("student.dashboard.coursesHint")}
          tone="bg-green-500"
        />
        <StatCard
          title={t("student.dashboard.credits")}
          value={loading ? "..." : formatNumber(creditos)}
          hint={t("student.dashboard.creditsHint")}
          tone="bg-blue-500"
        />
        <StatCard
          title={t("student.dashboard.average")}
          value={loading ? "..." : promedioLabel}
          hint={t("student.dashboard.averageHint")}
          tone="bg-emerald-500/10"
        />
        <StatCard
          title={t("student.dashboard.pending")}
          value={loading ? "..." : formatNumber(pendientes.length)}
          hint={t("student.dashboard.pendingHint")}
          tone="bg-amber-500/10"
        />
      </section>

      <section className="bg-surface p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("student.dashboard.myCourses")}</h2>
          <Link href="/student/cursos" className="text-sm text-green-700 hover:underline">{t("common.viewAll")}</Link>
        </div>
        {loading ? <div className="space-y-3" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-5/6" /></div> : rows.length === 0 ? <p className="text-fg-muted">{t("student.dashboard.noCourses")}</p> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <caption className="sr-only">{t("student.dashboard.myCourses")}</caption>
              <thead className="bg-surface-muted text-fg-muted">
                <tr>
                  <th scope="col" className="text-left px-4 py-3">{t("student.dashboard.course")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("student.dashboard.teacher")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("student.dashboard.semester")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("student.dashboard.state")}</th>
                  <th scope="col" className="text-left px-4 py-3">{t("student.dashboard.averageShort")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 6).map((r) => (
                  <tr key={r.id_matricula} className="border-t">
                    <td className="px-4 py-3 font-medium text-fg">{r.nombre_curso}</td>
                    <td className="px-4 py-3">{r.profesor_nombre || t("student.dashboard.noTeacher")}</td>
                    <td className="px-4 py-3">{formatNumber(r.semestre)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs ${String(r.estado).toUpperCase() === "ACTIVA" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {String(r.estado).toUpperCase() === "ACTIVA" ? t("status.activa") : t("status.inactiva")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {r.avg === null || r.avg === undefined
                        ? <span className="text-amber-600">{t("status.pendiente")}</span>
                        : formatNumber(r.avg)}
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
          <h2 className="text-lg font-semibold">{t("student.dashboard.pendingTitle")}</h2>
          <Link href="/student/notas" className="text-sm text-green-700 hover:underline">{t("student.dashboard.viewGrades")}</Link>
        </div>
        {loading ? <div className="space-y-3" aria-busy="true"><div className="skeleton h-4 w-2/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-4 w-3/5" /></div> : pendientes.length === 0 ? <p className="text-fg-muted">{t("student.dashboard.noPending")}</p> : (
          <ul className="divide-y">
            {pendientes.slice(0, 6).map((r) => (
              <li key={r.id_matricula} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-fg">{r.nombre_curso}</p>
                  <p className="text-sm text-fg-muted">
                    {t("student.dashboard.semester")} {formatNumber(r.semestre)} · {r.profesor_nombre || t("student.dashboard.noTeacher")}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">{t("status.pendiente")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
