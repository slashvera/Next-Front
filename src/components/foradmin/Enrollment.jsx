"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Plus,
  Search,
  UserRound,
  Users,
} from "lucide-react";
import { getMatriculas, createMatricula, updateMatricula } from "@/api/matriculas";
import { getStudents } from "@/api/students";
import { getCursos } from "@/api/cursos";
import { useNotify } from "@/hooks/useNotify";
import useListQuery from "@/hooks/useListQuery";
import { useI18n } from "@/i18n";
import { usePreferences } from "@/preferences";
import { fullName } from "@/lib/people";
import Modal from "@/components/Modal";
import Field from "@/components/ui/Field";
import Select from "@/components/ui/Select";
import SearchSelect from "@/components/ui/SearchSelect";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import TablePagination from "@/components/ui/TablePagination";

const emptyForm = { id_std: "", id_curso: "", semestre: "" };

function SummaryCard({ icon, title, lines }) {
  return (
    <div className="flex gap-3 rounded-xl border border-line bg-surface-muted/70 p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-blue-600 shadow-sm">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-fg-subtle">{title}</p>
        {lines.map((line, index) => (
          <p
            key={index}
            className={`truncate ${
              index === 0 ? "text-sm font-medium text-fg" : "text-xs text-fg-subtle"
            }`}
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function EnrollmentPage() {
  const notify = useNotify();
  const { t, formatNumber } = useI18n();
  const { preferences } = usePreferences();
  const [matriculas, setMatriculas] = useState([]);
  const [students, setStudents] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const loadAll = async () => {
    const [matRes, stdRes, curRes] = await Promise.all([
      getMatriculas(),
      getStudents(),
      getCursos(),
    ]);
    setMatriculas(matRes.data || []);
    setStudents(stdRes.data || []);
    setCursos(curRes.data || []);
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        await loadAll();
      } catch (error) {
        console.error("Error cargando datos de matrícula:", error.response?.data || error);
        if (active) notify.error(t("admin.enrollment.loadError"));
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const studentOptions = useMemo(
    () =>
      students.map((student) => ({
        value: String(student.id_std),
        label: fullName(student),
        hint: [
          student.correo_std,
          `ID ${student.id_std}`,
          student.is_active ? null : t("status.inactivo"),
        ]
          .filter(Boolean)
          .join(" · "),
        searchText: `${student.correo_std || ""} ${student.id_std}`,
      })),
    [students, t]
  );

  const cursoOptions = useMemo(
    () =>
      cursos.map((curso) => {
        const inscritos = matriculas.filter(
          (matricula) =>
            Number(matricula.id_curso) === Number(curso.id_curso) &&
            String(matricula.estado).toUpperCase() === "ACTIVA"
        ).length;

        return {
          value: String(curso.id_curso),
          label: `${curso.codigo_curso ? `${curso.codigo_curso} · ` : ""}${curso.nombre_curso}`,
          hint: [
            `${t("common.year")} ${curso.year_curso} · ${t("common.semester")} ${curso.semestre_curso}`,
            `${curso.creditos_curso} ${t("admin.courses.credits")}`,
            `${inscritos} ${t("admin.courses.enrolled")}`,
          ].join(" · "),
          searchText: curso.codigo_curso || "",
        };
      }),
    [cursos, matriculas, t]
  );

  const list = useListQuery(matriculas, {
    pageSize: preferences.pageSize,
    initialStatus: "all",
    text: (matricula) =>
      `${matricula.estudiante_nombre || ""} ${matricula.estudiante_apellido || ""} ${
        matricula.nombre_curso || ""
      } ${matricula.curso_codigo || ""}`,
    active: (matricula) => String(matricula.estado).toUpperCase() === "ACTIVA",
  });

  const selectedStudent = students.find(
    (student) => String(student.id_std) === String(formData.id_std)
  );
  const selectedCurso = cursos.find(
    (curso) => String(curso.id_curso) === String(formData.id_curso)
  );

  const matriculaExistente = useMemo(() => {
    if (!formData.id_std || !formData.id_curso || !formData.semestre) return null;
    return (
      matriculas.find(
        (matricula) =>
          Number(matricula.id_std) === Number(formData.id_std) &&
          Number(matricula.id_curso) === Number(formData.id_curso) &&
          Number(matricula.semestre) === Number(formData.semestre)
      ) || null
    );
  }, [matriculas, formData]);

  const estaActiva = matriculaExistente
    ? String(matriculaExistente.estado).toUpperCase() === "ACTIVA"
    : false;

  const abrirModal = () => {
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.id_std || !formData.id_curso || !formData.semestre) {
      notify.warning(t("admin.enrollment.incomplete"));
      return;
    }

    if (estaActiva) {
      notify.warning(t("admin.enrollment.alreadyActive"));
      return;
    }

    try {
      setSubmitting(true);
      const response = await createMatricula({
        id_std: Number(formData.id_std),
        id_curso: Number(formData.id_curso),
        semestre: Number(formData.semestre),
        estado: "ACTIVA",
      });

      notify.success(
        response.status === 200
          ? t("admin.enrollment.reactivated")
          : t("admin.enrollment.created")
      );

      setModalOpen(false);
      setFormData(emptyForm);
      await loadAll();
    } catch (error) {
      console.error("Error creando matrícula:", error.response?.data || error);
      const serverErrors = error.response?.data;
      const fieldError =
        serverErrors?.non_field_errors?.[0] ||
        serverErrors?.id_std?.[0] ||
        serverErrors?.id_curso?.[0] ||
        serverErrors?.semestre?.[0] ||
        serverErrors?.detail;
      notify.error(fieldError ? String(fieldError) : t("admin.enrollment.createError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEstado = async () => {
    if (!confirm) return;
    const { matricula, next } = confirm;

    try {
      setBusy(true);
      await updateMatricula(matricula.id_matricula, { estado: next });
      notify.success(
        next === "INACTIVA" ? t("admin.enrollment.deactivated") : t("admin.enrollment.activated")
      );
      setConfirm(null);
      await loadAll();
    } catch (error) {
      console.error("Error actualizando matrícula:", error.response?.data || error);
      notify.error(error.response?.data?.detail || t("admin.enrollment.updateError"));
    } finally {
      setBusy(false);
    }
  };

  const activasCount = matriculas.filter(
    (matricula) => String(matricula.estado).toUpperCase() === "ACTIVA"
  ).length;

  const nombreMatricula = (matricula) =>
    `${matricula.estudiante_nombre || ""} ${matricula.estudiante_apellido || ""}`.trim() ||
    t("admin.enrollment.noStudent");

  const filtrando = list.query !== "" || list.status !== "all";
  const vacio = !loading && list.filtered.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ClipboardList}
        title={t("admin.enrollment.title")}
        description={t("admin.enrollment.subtitle")}
        actions={
          <>
            <Badge variant="positive" dot>
              {t("admin.lists.activeCount", { count: formatNumber(activasCount) })}
            </Badge>
            <Badge variant="neutral">
              {t("admin.lists.totalCount", { count: formatNumber(matriculas.length) })}
            </Badge>
            <Button onClick={abrirModal} icon={Plus}>
              {t("admin.enrollment.add")}
            </Button>
          </>
        }
      />

      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={list.query}
              onChange={(event) => list.onSearch(event.target.value)}
              placeholder={t("admin.enrollment.search")}
              aria-label={t("admin.enrollment.search")}
              className="min-h-10 w-full rounded-lg border border-line-strong bg-surface py-2 pl-9 pr-3 text-sm text-fg shadow-sm placeholder:text-fg-subtle focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-[var(--accent)]/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="enrollment-status" className="sr-only">
              {t("common.status")}
            </label>
            <Select
              id="enrollment-status"
              value={list.status}
              onChange={(event) => list.onStatus(event.target.value)}
              className="w-auto py-2"
            >
              <option value="all">{t("admin.enrollment.allFilter")}</option>
              <option value="active">{t("admin.enrollment.activeFilter")}</option>
              <option value="inactive">{t("admin.enrollment.inactiveFilter")}</option>
            </Select>
            {filtrando ? (
              <Button size="sm" variant="ghost" onClick={list.reset}>
                {t("admin.lists.noResultsAction")}
              </Button>
            ) : null}
          </div>
        </div>

        {loading ? (
          <div className="overflow-x-auto" aria-busy="true">
            <table className="data-table min-w-full divide-y divide-line text-sm">
              <thead className="bg-surface-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-fg-muted">{t("admin.enrollment.student")}</th>
                  <th className="px-4 py-3 text-left font-semibold text-fg-muted">{t("admin.enrollment.course")}</th>
                  <th className="px-4 py-3 text-left font-semibold text-fg-muted">{t("admin.enrollment.date")}</th>
                  <th className="px-4 py-3 text-left font-semibold text-fg-muted">{t("admin.enrollment.grade")}</th>
                  <th className="px-4 py-3 text-left font-semibold text-fg-muted">{t("common.status")}</th>
                  <th className="px-4 py-3 text-right font-semibold text-fg-muted">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface">
                <TableSkeleton rows={6} cols={6} />
              </tbody>
            </table>
          </div>
        ) : vacio ? (
          <div className="p-4">
            <EmptyState
              icon={matriculas.length === 0 ? ClipboardList : Search}
              title={
                matriculas.length === 0
                  ? t("admin.enrollment.emptyTitle")
                  : t("admin.lists.emptySearch")
              }
              description={
                matriculas.length === 0
                  ? t("admin.enrollment.emptyDesc")
                  : t("admin.lists.emptySearchDesc")
              }
              action={
                matriculas.length === 0 ? (
                  <Button onClick={abrirModal} icon={Plus}>
                    {t("admin.enrollment.add")}
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={list.reset}>
                    {t("admin.lists.noResultsAction")}
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="data-table min-w-full border-collapse text-sm">
                <caption className="sr-only">{t("admin.enrollment.records")}</caption>
                <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-fg-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.enrollment.student")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.enrollment.course")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      {t("admin.enrollment.semester")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.enrollment.status")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      {t("common.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.paged.map((matricula) => {
                    const activa = String(matricula.estado).toUpperCase() === "ACTIVA";
                    return (
                      <tr key={matricula.id_matricula} className="hover:bg-surface-muted">
                        <td className="px-4 py-3 font-medium text-fg">
                          {nombreMatricula(matricula)}
                        </td>
                        <td className="px-4 py-3 text-fg-muted">
                          {matricula.curso_codigo ? (
                            <span className="font-mono text-xs text-fg-subtle">
                              {matricula.curso_codigo} ·{" "}
                            </span>
                          ) : null}
                          {matricula.nombre_curso || t("admin.enrollment.noCourse")}
                        </td>
                        <td className="px-4 py-3 text-center tabular-nums text-fg-muted">
                          {formatNumber(matricula.semestre)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={activa ? "positive" : "negative"} dot>
                            {activa ? t("status.activa") : t("status.inactiva")}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end">
                            <Button
                              size="sm"
                              variant={activa ? "danger" : "success"}
                              onClick={() =>
                                setConfirm({
                                  matricula,
                                  next: activa ? "INACTIVA" : "ACTIVA",
                                })
                              }
                            >
                              {activa ? t("admin.enrollment.deactivate") : t("admin.enrollment.activate")}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-line md:hidden">
              {list.paged.map((matricula) => {
                const activa = String(matricula.estado).toUpperCase() === "ACTIVA";
                return (
                  <article key={matricula.id_matricula} className="data-card space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-fg">
                          {nombreMatricula(matricula)}
                        </p>
                        <p className="text-sm text-fg-muted">
                          {matricula.nombre_curso || t("admin.enrollment.noCourse")}
                        </p>
                      </div>
                      <Badge variant={activa ? "positive" : "negative"} dot>
                        {activa ? t("status.activa") : t("status.inactiva")}
                      </Badge>
                    </div>
                    <p className="text-xs text-fg-subtle">
                      {t("admin.enrollment.semester")} {formatNumber(matricula.semestre)}
                    </p>
                    <Button
                      size="sm"
                      variant={activa ? "danger" : "success"}
                      onClick={() =>
                        setConfirm({ matricula, next: activa ? "INACTIVA" : "ACTIVA" })
                      }
                    >
                      {activa ? t("admin.enrollment.deactivate") : t("admin.enrollment.activate")}
                    </Button>
                  </article>
                );
              })}
            </div>
          </>
        )}

        <TablePagination
          page={list.page}
          totalPages={list.totalPages}
          total={list.filtered.length}
          onPage={list.setPage}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("admin.enrollment.modalTitle")}
        subtitle={t("admin.enrollment.modalSubtitle")}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={t("admin.enrollment.student")}
              htmlFor="enroll-student"
              required
              className="sm:col-span-2"
            >
              <SearchSelect
                id="enroll-student"
                value={formData.id_std}
                onChange={(value) => setFormData((current) => ({ ...current, id_std: value }))}
                options={studentOptions}
                placeholder={t("admin.enrollment.selectStudent")}
                searchPlaceholder={t("admin.enrollment.searchStudent")}
                emptyMessage={t("admin.lists.emptySearch")}
              />
            </Field>

            <Field
              label={t("admin.enrollment.course")}
              htmlFor="enroll-course"
              required
              className="sm:col-span-2"
            >
              <SearchSelect
                id="enroll-course"
                value={formData.id_curso}
                onChange={(value) =>
                  setFormData((current) => {
                    const curso = cursos.find((item) => String(item.id_curso) === String(value));
                    return {
                      ...current,
                      id_curso: value,
                      semestre: current.semestre || (curso ? String(curso.semestre_curso) : ""),
                    };
                  })
                }
                options={cursoOptions}
                placeholder={t("admin.enrollment.selectCourse")}
                searchPlaceholder={t("admin.enrollment.searchCourse")}
                emptyMessage={t("admin.lists.emptySearch")}
              />
            </Field>

            <Field label={t("admin.enrollment.semester")} htmlFor="enroll-semester" required>
              <Select
                id="enroll-semester"
                value={formData.semestre}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, semestre: event.target.value }))
                }
              >
                <option value="">{t("common.select")}</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </Select>
            </Field>
          </div>

          {selectedStudent || selectedCurso ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {selectedStudent ? (
                <SummaryCard
                  icon={<UserRound size={18} aria-hidden="true" />}
                  title={t("admin.enrollment.summaryStudent")}
                  lines={[
                    fullName(selectedStudent),
                    selectedStudent.correo_std || t("common.noEmail"),
                    `ID ${selectedStudent.id_std}`,
                  ]}
                />
              ) : null}

              {selectedCurso ? (
                <SummaryCard
                  icon={<GraduationCap size={18} aria-hidden="true" />}
                  title={t("admin.enrollment.summaryCourse")}
                  lines={[
                    selectedCurso.nombre_curso,
                    `${selectedCurso.codigo_curso || t("common.notAvailable")} · ${t(
                      "common.year"
                    )} ${selectedCurso.year_curso}`,
                    `${selectedCurso.creditos_curso} ${t("admin.courses.credits")} · ${t(
                      "common.semester"
                    )} ${selectedCurso.semestre_curso}`,
                  ]}
                />
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-xs text-fg-subtle">{t("admin.enrollment.chooseHint")}</p>
          )}

          {matriculaExistente ? (
            <div
              className={`mt-4 rounded-xl border p-3 text-sm ${
                estaActiva
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                  : "border-blue-200 bg-accent-soft text-accent-fg"
              }`}
              role="status"
            >
              {estaActiva ? (
                <p className="flex items-start gap-2">
                  <Users size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {t("admin.enrollment.alreadyActive")}
                </p>
              ) : (
                <p className="flex items-start gap-2">
                  <CalendarDays size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {t("admin.enrollment.willReactivate")}
                </p>
              )}
            </div>
          ) : null}

          <div className="sticky bottom-0 z-10 -mx-6 -mb-5 mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface/95 px-6 py-4 backdrop-blur">
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              icon={Plus}
              loading={submitting}
              loadingLabel={t("common.saving")}
              disabled={estaActiva}
            >
              {t("admin.enrollment.register")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={handleEstado}
        busy={busy}
        variant={confirm?.next === "INACTIVA" ? "danger" : "primary"}
        title={
          confirm?.next === "INACTIVA"
            ? t("admin.enrollment.confirmDeactivateTitle")
            : t("admin.enrollment.confirmActivateTitle")
        }
        description={
          confirm?.next === "INACTIVA"
            ? t("admin.enrollment.confirmDeactivateBody", {
                name: nombreMatricula(confirm?.matricula || {}),
                course: confirm?.matricula?.nombre_curso,
              })
            : t("admin.enrollment.confirmActivateBody", {
                name: nombreMatricula(confirm?.matricula || {}),
                course: confirm?.matricula?.nombre_curso,
              })
        }
        confirmLabel={
          confirm?.next === "INACTIVA"
            ? t("admin.enrollment.deactivate")
            : t("admin.enrollment.activate")
        }
      />
    </div>
  );
}
