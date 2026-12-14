"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Pencil, Search, Trash2 } from "lucide-react";
import { getCursos, deleteCurso } from "@/api/cursos";
import { getTutors } from "@/api/tutors";
import { getMatriculas } from "@/api/matriculas";
import { useNotify } from "@/hooks/useNotify";
import useListQuery from "@/hooks/useListQuery";
import { useI18n } from "@/i18n";
import { usePreferences } from "@/preferences";
import { fullName } from "@/lib/people";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import TablePagination from "@/components/ui/TablePagination";

export default function CursoList({ onAdd, onEdit, refreshKey = 0 }) {
  const notify = useNotify();
  const { t, formatNumber } = useI18n();
  const { preferences } = usePreferences();
  const [cursos, setCursos] = useState([]);
  const [tutores, setTutores] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const [cursosRes, tutoresRes, matriculasRes] = await Promise.all([
          getCursos(),
          getTutors(),
          getMatriculas(),
        ]);
        if (!isMounted) return;
        setCursos(cursosRes.data || []);
        setTutores(tutoresRes.data || []);
        setMatriculas(matriculasRes.data || []);
      } catch (error) {
        console.error("ERROR AXIOS:", error);
        if (isMounted) notify.error(t("admin.courses.removeError"));
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [refreshKey, reloadKey, notify, t]);

  const tutoresPorId = useMemo(
    () => new Map(tutores.map((tutor) => [Number(tutor.id_tutor), tutor])),
    [tutores]
  );

  const inscritosPorCurso = useMemo(() => {
    const mapa = new Map();
    matriculas.forEach((matricula) => {
      if (String(matricula.estado).toUpperCase() !== "ACTIVA") return;
      const id = Number(matricula.id_curso);
      mapa.set(id, (mapa.get(id) || 0) + 1);
    });
    return mapa;
  }, [matriculas]);

  const list = useListQuery(cursos, {
    pageSize: preferences.pageSize,
    text: (curso) => {
      const tutor = tutoresPorId.get(Number(curso.id_tutor));
      return `${curso.codigo_curso || ""} ${curso.nombre_curso || ""} ${
        tutor ? fullName(tutor) : ""
      }`;
    },
  });

  const handleDelete = async () => {
    if (!pending) return;
    try {
      setBusy(true);
      await deleteCurso(pending.id_curso);
      notify.success(t("admin.courses.removed"));
      setPending(null);
      setReloadKey((k) => k + 1);
    } catch (error) {
      console.error("Error dando de baja el curso:", error.response?.data || error);
      notify.error(error.response?.data?.detail || t("admin.courses.removeError"));
    } finally {
      setBusy(false);
    }
  };

  const nombreTutor = (curso) => {
    const tutor = tutoresPorId.get(Number(curso.id_tutor));
    return tutor ? fullName(tutor) : t("admin.courses.noTutor");
  };

  const vacio = !loading && list.filtered.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("nav.courses")}
        icon={BookOpen}
        title={t("admin.courses.title")}
        description={t("admin.courses.subtitle")}
        actions={
          <Button onClick={onAdd} icon={BookOpen}>
            {t("admin.courses.add")}
          </Button>
        }
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={list.query}
              onChange={(event) => list.onSearch(event.target.value)}
              placeholder={t("admin.courses.search")}
              aria-label={t("admin.courses.search")}
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
          {list.query ? (
            <Button size="sm" variant="ghost" onClick={list.reset}>
              {t("admin.lists.noResultsAction")}
            </Button>
          ) : null}
        </div>

        {loading ? (
          <p className="px-4 py-10 text-center text-sm text-slate-600">{t("common.loading")}</p>
        ) : vacio ? (
          <div className="p-4">
            <EmptyState
              icon={cursos.length === 0 ? BookOpen : Search}
              title={cursos.length === 0 ? t("admin.courses.emptyTitle") : t("admin.lists.emptySearch")}
              description={
                cursos.length === 0 ? t("admin.courses.emptyDesc") : t("admin.lists.emptySearchDesc")
              }
              action={
                cursos.length === 0 ? (
                  <Button onClick={onAdd} icon={BookOpen}>
                    {t("admin.courses.add")}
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
                <caption className="sr-only">{t("admin.courses.title")}</caption>
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.courses.code")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.courses.name")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("common.period")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      {t("admin.courses.credits")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.courses.tutor")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-center">
                      {t("admin.courses.enrolled")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      {t("common.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {list.paged.map((curso) => (
                    <tr key={curso.id_curso} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {curso.codigo_curso}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {curso.nombre_curso}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {curso.year_curso} · {t("common.semester")} {curso.semestre_curso}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums text-slate-600">
                        {formatNumber(curso.creditos_curso)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{nombreTutor(curso)}</td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={inscritosPorCurso.get(Number(curso.id_curso)) ? "info" : "neutral"}>
                          {formatNumber(inscritosPorCurso.get(Number(curso.id_curso)) || 0)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={Pencil}
                            onClick={() => onEdit(curso.id_curso)}
                            aria-label={t("common.edit")}
                            title={t("common.edit")}
                          />
                          <Button
                            size="sm"
                            variant="danger"
                            icon={Trash2}
                            onClick={() => setPending(curso)}
                            aria-label={t("common.remove")}
                            title={t("common.remove")}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {list.paged.map((curso) => (
                <article key={curso.id_curso} className="data-card space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-slate-500">{curso.codigo_curso}</p>
                      <p className="font-semibold text-slate-900">{curso.nombre_curso}</p>
                    </div>
                    <Badge variant="info">
                      {formatNumber(curso.creditos_curso)} {t("admin.courses.credits")}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {curso.year_curso} · {t("common.semester")} {curso.semestre_curso}
                  </p>
                  <p className="text-sm text-slate-600">{nombreTutor(curso)}</p>
                  <p className="text-xs text-slate-500">
                    {t("admin.courses.enrolled")}:{" "}
                    {formatNumber(inscritosPorCurso.get(Number(curso.id_curso)) || 0)}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Pencil}
                      onClick={() => onEdit(curso.id_curso)}
                    >
                      {t("common.edit")}
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => setPending(curso)}>
                      {t("common.remove")}
                    </Button>
                  </div>
                </article>
              ))}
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

      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={handleDelete}
        busy={busy}
        title={t("admin.courses.confirmTitle")}
        description={t("admin.courses.confirmBody", {
          name: pending?.nombre_curso,
          code: pending?.codigo_curso,
        })}
        confirmLabel={t("common.confirmRemove")}
      />
    </div>
  );
}
