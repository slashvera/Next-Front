"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Pencil, Search, Trash2 } from "lucide-react";
import { getTutors, deleteTutor } from "@/api/tutors";
import { useNotify } from "@/hooks/useNotify";
import useListQuery from "@/hooks/useListQuery";
import { useI18n } from "@/i18n";
import { usePreferences } from "@/preferences";
import { fullName, genderKey } from "@/lib/people";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Select from "@/components/ui/Select";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import TablePagination from "@/components/ui/TablePagination";

export default function TutorList({ onAdd, onEdit, refreshKey = 0 }) {
  const notify = useNotify();
  const { t } = useI18n();
  const { preferences } = usePreferences();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadTutors = async () => {
      try {
        setLoading(true);
        const res = await getTutors();
        if (isMounted) setTutors(res.data || []);
      } catch (error) {
        console.error("Error cargando tutores:", error);
        if (isMounted) notify.error(t("admin.tutors.removeError"));
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadTutors();
    return () => {
      isMounted = false;
    };
  }, [refreshKey, reloadKey, notify, t]);

  const list = useListQuery(tutors, {
    pageSize: preferences.pageSize,
    text: (tutor) =>
      `${fullName(tutor)} ${tutor.correo_tutor || ""} ${t(`gender.${genderKey(tutor)}`)} TH-${tutor.id_tutor}`,
    active: (tutor) => Boolean(tutor.is_active),
  });

  const handleDelete = async () => {
    if (!pending) return;
    try {
      setBusy(true);
      await deleteTutor(pending.id_tutor);
      notify.success(t("admin.tutors.removed"));
      setPending(null);
      setReloadKey((k) => k + 1);
    } catch (error) {
      console.error("Error dando de baja al tutor:", error.response?.data || error);
      notify.error(error.response?.data?.detail || t("admin.tutors.removeError"));
    } finally {
      setBusy(false);
    }
  };

  const filtrando = list.query !== "" || list.status !== "all";
  const vacio = !loading && list.filtered.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("nav.tutors")}
        icon={GraduationCap}
        title={t("admin.tutors.title")}
        description={t("admin.tutors.subtitle")}
        actions={
          <Button onClick={onAdd} icon={GraduationCap}>
            {t("admin.tutors.add")}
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
              placeholder={t("admin.tutors.search")}
              aria-label={t("admin.tutors.search")}
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="tutors-status" className="sr-only">
              {t("common.status")}
            </label>
            <Select
              id="tutors-status"
              value={list.status}
              onChange={(event) => list.onStatus(event.target.value)}
              className="w-auto py-2"
            >
              <option value="all">{t("admin.lists.filterAll")}</option>
              <option value="active">{t("admin.lists.filterActive")}</option>
              <option value="inactive">{t("admin.lists.filterInactive")}</option>
            </Select>
            {filtrando ? (
              <Button size="sm" variant="ghost" onClick={list.reset}>
                {t("admin.lists.noResultsAction")}
              </Button>
            ) : null}
          </div>
        </div>

        {loading ? (
          <p className="px-4 py-10 text-center text-sm text-slate-600">{t("common.loading")}</p>
        ) : vacio ? (
          <div className="p-4">
            <EmptyState
              icon={tutors.length === 0 ? GraduationCap : Search}
              title={
                tutors.length === 0 ? t("admin.tutors.emptyTitle") : t("admin.lists.emptySearch")
              }
              description={
                tutors.length === 0 ? t("admin.tutors.emptyDesc") : t("admin.lists.emptySearchDesc")
              }
              action={
                tutors.length === 0 ? (
                  <Button onClick={onAdd} icon={GraduationCap}>
                    {t("admin.tutors.add")}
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
                <caption className="sr-only">{t("admin.tutors.title")}</caption>
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.tutors.code")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.tutors.name")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("common.email")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("common.gender")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("common.status")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      {t("common.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {list.paged.map((tutor) => (
                    <tr key={tutor.id_tutor} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        TH-{tutor.id_tutor}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{fullName(tutor)}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {tutor.correo_tutor || (
                          <span className="italic text-slate-400">{t("common.noEmail")}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {t(`gender.${genderKey(tutor)}`)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={tutor.is_active ? "positive" : "negative"} dot>
                          {tutor.is_active ? t("status.activo") : t("status.inactivo")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={Pencil}
                            onClick={() => onEdit(tutor.id_tutor)}
                            aria-label={t("common.edit")}
                            title={t("common.edit")}
                          />
                          <Button
                            size="sm"
                            variant="danger"
                            icon={Trash2}
                            onClick={() => setPending(tutor)}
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
              {list.paged.map((tutor) => (
                <article key={tutor.id_tutor} className="data-card space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{fullName(tutor)}</p>
                      <p className="font-mono text-xs text-slate-500">TH-{tutor.id_tutor}</p>
                    </div>
                    <Badge variant={tutor.is_active ? "positive" : "negative"} dot>
                      {tutor.is_active ? t("status.activo") : t("status.inactivo")}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {tutor.correo_tutor || t("common.noEmail")}
                  </p>
                  <p className="text-sm text-slate-600">{t(`gender.${genderKey(tutor)}`)}</p>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Pencil}
                      onClick={() => onEdit(tutor.id_tutor)}
                    >
                      {t("common.edit")}
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => setPending(tutor)}>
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
        title={t("admin.tutors.confirmTitle")}
        description={t("admin.tutors.confirmBody", { name: fullName(pending) })}
        confirmLabel={t("common.confirmRemove")}
      />
    </div>
  );
}
