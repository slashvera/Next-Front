"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  TrendingUp,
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
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { buildDashboard, filtrarMatriculas, yearsDisponibles } from "@/lib/reports/metrics";
import { UMBRAL_APROBACION, fmtNota } from "@/lib/reports/format";
import { useI18n } from "@/i18n";
import { usePreferences } from "@/preferences";

function KpiCard({ label, value, caption, icon: Icon, tone, loading }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-fg sm:text-3xl">
            {loading ? (
              <span className="inline-block h-8 w-16 animate-pulse rounded bg-[var(--line-strong)]" />
            ) : (
              value
            )}
          </p>
        </div>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tone}`}
        >
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 truncate text-xs text-fg-muted">
        {loading ? "…" : caption}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const { t, months, formatNumber } = useI18n();
  const { preferences, ready } = usePreferences();
  const [data, setData] = useState({
    cursos: [],
    estudiantes: [],
    tutores: [],
    matriculas: [],
    notas: [],
  });
  const [loading, setLoading] = useState(true);
  const [yearOverride, setYearOverride] = useState(null);
  const [semestreOverride, setSemestreOverride] = useState(null);
  const [tab, setTab] = useState("enrollments");

  // Los valores por defecto de Preferencias se aplican como fallback hasta que
  // el usuario elige un periodo explícitamente (incluido "todos").
  const year = yearOverride ?? (ready ? preferences.defaultYear : "");
  const semestre = semestreOverride ?? (ready ? preferences.defaultSemester : "");
  const setYear = setYearOverride;
  const setSemestre = setSemestreOverride;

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

      const valor = (resultado) =>
        resultado.status === "fulfilled" ? resultado.value.data || [] : [];

      results.forEach((resultado, index) => {
        if (resultado.status === "rejected") {
          console.error("Error cargando datos del panel:", index, resultado.reason);
        }
      });

      const [cursos, estudiantes, tutores, matriculas, notas] = results;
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

  const years = useMemo(
    () => yearsDisponibles(data.cursos, data.matriculas),
    [data.cursos, data.matriculas]
  );

  const filteredMatriculas = useMemo(
    () => filtrarMatriculas(data.matriculas, { year, semestre }),
    [data.matriculas, year, semestre]
  );

  const filteredNotas = useMemo(() => {
    const ids = new Set(filteredMatriculas.map((matricula) => Number(matricula.id_matricula)));
    return data.notas.filter((nota) => ids.has(Number(nota.id_matricula)));
  }, [data.notas, filteredMatriculas]);

  const filteredCursos = useMemo(
    () =>
      data.cursos.filter(
        (curso) =>
          (!year || String(curso.year_curso) === String(year)) &&
          (!semestre || String(curso.semestre_curso) === String(semestre))
      ),
    [data.cursos, year, semestre]
  );

  const dashboard = useMemo(
    () =>
      buildDashboard(
        {
          ...data,
          cursos: filteredCursos,
          matriculas: filteredMatriculas,
          notas: filteredNotas,
        },
        {
          status: {
            activa: t("status.activa"),
            inactiva: t("status.inactiva"),
            aprobado: t("status.aprobado"),
            reprobado: t("status.reprobado"),
            sinNota: t("status.sinNota"),
          },
          genderLabel: (key) => t(`gender.${key}`),
          months,
        }
      ),
    [data, filteredCursos, filteredMatriculas, filteredNotas, t, months]
  );

  const { kpis } = dashboard;
  const hasPeriodFilter = Boolean(year || semestre);
  const noPeriodData = hasPeriodFilter && filteredMatriculas.length === 0;

  const tabs = [
    { id: "enrollments", label: t("admin.dashboard.tabs.enrollments") },
    { id: "performance", label: t("admin.dashboard.tabs.performance") },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title={t("admin.dashboard.title")}
        description={t("admin.dashboard.description")}
        actions={
          <Link
            href="/administrador/reports"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)]"
          >
            <GraduationCap size={16} aria-hidden="true" />
            {t("admin.dashboard.goDocuments")}
          </Link>
        }
      />

      <section
        aria-label={t("admin.dashboard.period")}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm"
      >
        <div className="min-w-40">
          <label htmlFor="dash-year" className="mb-1 block text-xs font-medium text-fg-muted">
            {t("common.year")}
          </label>
          <select
            id="dash-year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="min-h-10 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-fg shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-[var(--accent)]/10"
          >
            <option value="">{t("common.allYears")}</option>
            {years.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-40">
          <label
            htmlFor="dash-semester"
            className="mb-1 block text-xs font-medium text-fg-muted"
          >
            {t("common.semester")}
          </label>
          <select
            id="dash-semester"
            value={semestre}
            onChange={(event) => setSemestre(event.target.value)}
            className="min-h-10 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-fg shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-[var(--accent)]/10"
          >
            <option value="">{t("common.allSemesters")}</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>

        {hasPeriodFilter ? (
          <Button
            variant="ghost"
            onClick={() => {
              setYear("");
              setSemestre("");
            }}
          >
            {t("common.clear")}
          </Button>
        ) : null}

        <p className="ml-auto text-xs text-fg-subtle" aria-live="polite">
          {t("common.showing", {
            count: formatNumber(filteredMatriculas.length),
            total: formatNumber(data.matriculas.length),
          })}
        </p>
      </section>

      {noPeriodData ? (
        <p
          role="status"
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200"
        >
          {t("admin.dashboard.noPeriodData")}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={t("admin.dashboard.kpi.students")}
          value={formatNumber(kpis.estudiantesActivos)}
          caption={t("admin.dashboard.kpi.studentsCaption", {
            count: formatNumber(kpis.estudiantes),
          })}
          icon={Users}
          tone="bg-accent-soft text-accent"
          loading={loading}
        />
        <KpiCard
          label={t("admin.dashboard.kpi.enrollments")}
          value={formatNumber(kpis.matriculasActivas)}
          caption={t("admin.dashboard.kpi.enrollmentsCaption", {
            count: formatNumber(Math.max(kpis.matriculasTotal - kpis.matriculasActivas, 0)),
          })}
          icon={ClipboardList}
          tone="bg-emerald-50 text-emerald-700"
          loading={loading}
        />
        <KpiCard
          label={t("admin.dashboard.kpi.average")}
          value={fmtNota(kpis.promedioGeneral)}
          caption={t("admin.dashboard.kpi.averageCaption", {
            count: formatNumber(kpis.evaluadas),
          })}
          icon={TrendingUp}
          tone="bg-amber-500/10 text-amber-700 dark:text-amber-300"
          loading={loading}
        />
        <KpiCard
          label={t("admin.dashboard.kpi.risk")}
          value={formatNumber(kpis.enRiesgo)}
          caption={t("admin.dashboard.kpi.riskCaption", { umbral: UMBRAL_APROBACION })}
          icon={AlertTriangle}
          tone="bg-rose-500/10 text-rose-700 dark:text-rose-300"
          loading={loading}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label={t("admin.dashboard.title")} className="inline-flex rounded-lg border border-line bg-surface p-1 shadow-sm">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={active}
                aria-controls={`panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${
                  active ? "bg-blue-600 text-white" : "text-fg-muted hover:bg-surface-muted"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "enrollments" ? (
        <div
          role="tabpanel"
          id="panel-enrollments"
          aria-labelledby="tab-enrollments"
          className="grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          <ChartCard
            title={t("admin.dashboard.charts.byCourse")}
            description={t("admin.dashboard.charts.byCourseDesc")}
            loading={loading}
            empty={!loading && dashboard.matriculaPorCurso.length === 0}
            emptyMessage={t("admin.dashboard.charts.byCourseEmpty")}
            className="lg:col-span-2"
          >
            <BarChartH data={dashboard.matriculaPorCurso} valueFormatter={(value) => value} />
          </ChartCard>

          <ChartCard
            title={t("admin.dashboard.charts.status")}
            description={t("admin.dashboard.charts.statusDesc")}
            loading={loading}
            empty={!loading && kpis.matriculasTotal === 0}
            emptyMessage={t("admin.dashboard.charts.statusEmpty")}
          >
            <DonutChart
              data={dashboard.estadoMatriculas}
              centerLabel={t("admin.dashboard.charts.enrollmentsCenter")}
              valueFormatter={(value) => value}
            />
          </ChartCard>

          <ChartCard
            title={t("admin.dashboard.charts.byMonth")}
            description={t("admin.dashboard.charts.byMonthDesc")}
            loading={loading}
            empty={!loading && dashboard.matriculaPorMes.length === 0}
            emptyMessage={t("admin.dashboard.charts.byMonthEmpty")}
            className="lg:col-span-3"
          >
            <ColumnChart data={dashboard.matriculaPorMes} valueFormatter={(value) => value} />
          </ChartCard>
        </div>
      ) : (
        <div
          role="tabpanel"
          id="panel-performance"
          aria-labelledby="tab-performance"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          <ChartCard
            title={t("admin.dashboard.charts.approval")}
            description={t("admin.dashboard.charts.approvalDesc", { umbral: UMBRAL_APROBACION })}
            loading={loading}
            empty={!loading && kpis.evaluadas === 0 && kpis.sinNota === 0}
            emptyMessage={t("admin.dashboard.charts.approvalEmpty")}
          >
            <DonutChart
              data={dashboard.aprobacion}
              centerLabel={t("admin.dashboard.charts.evaluatedCenter")}
              valueFormatter={(value) => value}
            />
          </ChartCard>

          <ChartCard
            title={t("admin.dashboard.charts.gender")}
            description={t("admin.dashboard.charts.genderDesc")}
            loading={loading}
            empty={!loading && dashboard.genero.length === 0}
            emptyMessage={t("admin.dashboard.charts.genderEmpty")}
          >
            <DonutChart
              data={dashboard.genero}
              centerLabel={t("admin.dashboard.charts.studentsCenter")}
              valueFormatter={(value) => value}
            />
          </ChartCard>

          <ChartCard
            title={t("admin.dashboard.charts.avgByCourse")}
            description={t("admin.dashboard.charts.avgByCourseDesc")}
            loading={loading}
            empty={!loading && dashboard.promediosPorCurso.length === 0}
            emptyMessage={t("admin.dashboard.charts.avgByCourseEmpty")}
            className="lg:col-span-2"
          >
            <BarChartH
              data={dashboard.promediosPorCurso}
              valueFormatter={(value) => fmtNota(value)}
            />
          </ChartCard>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-fg">
              <AlertTriangle size={16} className="text-rose-500" aria-hidden="true" />
              {t("admin.dashboard.risk.title")}
            </h2>
            <p className="mt-0.5 text-xs text-fg-muted">
              {t("admin.dashboard.risk.description", { umbral: UMBRAL_APROBACION })}
            </p>
          </div>
          <Link
            href="/administrador/reports"
            className="text-sm font-semibold text-accent hover:underline"
          >
            {t("admin.dashboard.risk.view")}
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table min-w-full table-auto border-collapse text-sm">
            <caption className="sr-only">{t("admin.dashboard.risk.title")}</caption>
            <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-fg-muted">
              <tr>
                <th scope="col" className="px-5 py-3">
                  {t("admin.dashboard.risk.student")}
                </th>
                <th scope="col" className="px-5 py-3">
                  {t("admin.dashboard.risk.course")}
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  {t("admin.dashboard.risk.average")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan="3" className="px-5 py-6 text-center text-fg-muted">
                    {t("admin.dashboard.risk.loading")}
                  </td>
                </tr>
              ) : dashboard.enRiesgo.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-5 py-6 text-center text-fg-muted">
                    {t("admin.dashboard.risk.empty")}
                  </td>
                </tr>
              ) : (
                dashboard.enRiesgo.slice(0, 8).map((fila) => (
                  <tr key={fila.id_matricula} className="hover:bg-surface-muted">
                    <td className="px-5 py-3 font-medium text-fg">{fila.estudiante}</td>
                    <td className="px-5 py-3 text-fg-muted">
                      {fila.codigo ? `${fila.codigo} · ` : ""}
                      {fila.curso}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-rose-700">
                      <Badge variant="negative" print>
                        {fmtNota(fila.promedio)}
                      </Badge>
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
