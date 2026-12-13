"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { getCursos } from "@/api/cursos";
import { getStudents } from "@/api/students";
import { getTutors } from "@/api/tutors";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import ChartCard from "@/components/charts/ChartCard";
import BarChartH from "@/components/charts/BarChartH";
import ColumnChart from "@/components/charts/ColumnChart";
import DonutChart from "@/components/charts/DonutChart";
import { buildDashboard } from "@/lib/reports/metrics";
import { UMBRAL_APROBACION, fmtNota, fmtPromedio } from "@/lib/reports/format";

const KPIS = [
  {
    key: "estudiantesActivos",
    label: "Estudiantes activos",
    icon: Users,
    tone: "bg-blue-50 text-blue-600",
    caption: (kpis) => `${kpis.estudiantes} registrados en total`,
  },
  {
    key: "tutoresActivos",
    label: "Tutores activos",
    icon: UserRound,
    tone: "bg-violet-50 text-violet-600",
    caption: (kpis) => `${kpis.tutores} registrados en total`,
  },
  {
    key: "cursos",
    label: "Cursos",
    icon: BookOpen,
    tone: "bg-indigo-50 text-indigo-600",
    caption: (kpis) =>
      `${kpis.cursosConMatriculas} con matrículas activas`,
  },
  {
    key: "matriculasActivas",
    label: "Matrículas activas",
    icon: ClipboardList,
    tone: "bg-emerald-50 text-emerald-600",
    caption: (kpis) =>
      `${kpis.matriculasTotal - kpis.matriculasActivas} inactiva(s) conservadas`,
  },
  {
    key: "promedioGeneral",
    label: "Promedio general",
    icon: TrendingUp,
    tone: "bg-amber-50 text-amber-600",
    caption: (kpis) =>
      `${kpis.aprobados} aprobado(s) · ${kpis.reprobados} reprobado(s)`,
    format: (value) => fmtPromedio(value),
  },
  {
    key: "enRiesgo",
    label: "En riesgo",
    icon: AlertTriangle,
    tone: "bg-rose-50 text-rose-600",
    caption: () => `Promedio menor a ${UMBRAL_APROBACION}`,
  },
];

function KpiCard({ kpi, kpis, loading }) {
  const Icon = kpi.icon;
  const raw = kpis[kpi.key];
  const valor = kpi.format ? kpi.format(raw) : raw ?? "—";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {kpi.label}
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900">
            {loading ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-gray-200" /> : valor}
          </p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${kpi.tone}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 truncate text-xs text-gray-500">
        {loading ? "Cargando indicadores..." : kpi.caption(kpis)}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState({
    cursos: [],
    estudiantes: [],
    tutores: [],
    matriculas: [],
    notas: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const cargar = async () => {
      const results = await Promise.allSettled([
        getCursos(),
        getStudents(),
        getTutors(),
        getMatriculas(),
        getNotas(),
      ]);
      if (!active) return;

      const [cursos, estudiantes, tutores, matriculas, notas] = results;
      const valor = (resultado) =>
        resultado.status === "fulfilled" ? resultado.value.data || [] : [];

      results.forEach((resultado, index) => {
        if (resultado.status === "rejected") {
          console.error("Error cargando datos del panel:", index, resultado.reason);
        }
      });

      setData({
        cursos: valor(cursos),
        estudiantes: valor(estudiantes),
        tutores: valor(tutores),
        matriculas: valor(matriculas),
        notas: valor(notas),
      });
      setLoading(false);
    };

    void cargar();
    return () => {
      active = false;
    };
  }, []);

  const dashboard = useMemo(() => buildDashboard(data), [data]);
  const { kpis } = dashboard;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
            <LayoutDashboard size={14} aria-hidden="true" />
            Panel del administrador
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">Resumen académico</h1>
          <p className="mt-1 text-sm text-gray-500">
            Indicadores del periodo actual. Para documentos oficiales, visita{" "}
            <Link
              href="/administrador/reports"
              className="font-medium text-blue-600 underline-offset-2 hover:underline"
            >
              Reportes
            </Link>
            .
          </p>
        </div>

        <Link
          href="/administrador/reports"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
        >
          <GraduationCap size={16} aria-hidden="true" />
          Ir a documentos
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {KPIS.map((kpi) => (
          <KpiCard key={kpi.key} kpi={kpi} kpis={kpis} loading={loading} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Matrículas por curso"
          description="Cursos con más estudiantes activos."
          loading={loading}
          empty={!loading && dashboard.matriculaPorCurso.length === 0}
          emptyMessage="Aún no hay matrículas activas registradas."
          className="lg:col-span-2"
        >
          <BarChartH data={dashboard.matriculaPorCurso} valueFormatter={(value) => value} />
        </ChartCard>

        <ChartCard
          title="Estado de matrículas"
          description="Activas vs. inactivas (las bajas se conservan)."
          loading={loading}
          empty={!loading && kpis.matriculasTotal === 0}
          emptyMessage="Sin matrículas registradas."
        >
          <DonutChart
            data={dashboard.estadoMatriculas}
            centerLabel="Matrículas"
            valueFormatter={(value) => value}
          />
        </ChartCard>

        <ChartCard
          title="Matrículas por mes"
          description="Últimos periodos con movimientos."
          loading={loading}
          empty={!loading && dashboard.matriculaPorMes.length === 0}
          emptyMessage="Sin fechas de matrícula para agrupar."
        >
          <ColumnChart data={dashboard.matriculaPorMes} valueFormatter={(value) => value} />
        </ChartCard>

        <ChartCard
          title="Aprobación"
          description={`Umbral de aprobación: ${UMBRAL_APROBACION} puntos.`}
          loading={loading}
          empty={!loading && kpis.evaluadas === 0 && kpis.sinNota === 0}
          emptyMessage="Aún no hay notas registradas."
        >
          <DonutChart
            data={dashboard.aprobacion}
            centerLabel="Evaluadas"
            valueFormatter={(value) => value}
          />
        </ChartCard>

        <ChartCard
          title="Estudiantes por género"
          description="Distribución del padrón de estudiantes."
          loading={loading}
          empty={!loading && dashboard.genero.length === 0}
          emptyMessage="Sin estudiantes registrados."
        >
          <DonutChart
            data={dashboard.genero}
            centerLabel="Estudiantes"
            valueFormatter={(value) => value}
          />
        </ChartCard>

        <ChartCard
          title="Promedio por curso"
          description="Cursos evaluados, ordenados de mayor a menor."
          loading={loading}
          empty={!loading && dashboard.promediosPorCurso.length === 0}
          emptyMessage="Sin promedios calculados todavía."
          className="lg:col-span-3"
        >
          <BarChartH
            data={dashboard.promediosPorCurso}
            valueFormatter={(value) => fmtNota(value)}
          />
        </ChartCard>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
              <AlertTriangle size={16} className="text-rose-500" aria-hidden="true" />
              Estudiantes en riesgo
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Matrículas activas con promedio menor a {UMBRAL_APROBACION}.
            </p>
          </div>
          <Link
            href="/administrador/reports"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Ver rendimiento
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th scope="col" className="px-5 py-3">Estudiante</th>
                <th scope="col" className="px-5 py-3">Curso</th>
                <th scope="col" className="px-5 py-3 text-right">Promedio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="3" className="px-5 py-6 text-center text-gray-500">
                    Cargando estudiantes...
                  </td>
                </tr>
              ) : dashboard.enRiesgo.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-5 py-6 text-center text-gray-500">
                    Ningún estudiante activo está por debajo del umbral. 🎉
                  </td>
                </tr>
              ) : (
                dashboard.enRiesgo.slice(0, 8).map((fila) => (
                  <tr key={fila.id_matricula} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-800">{fila.estudiante}</td>
                    <td className="px-5 py-3 text-gray-600">
                      {fila.codigo ? `${fila.codigo} · ` : ""}
                      {fila.curso}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-rose-600">
                      {fmtNota(fila.promedio)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
