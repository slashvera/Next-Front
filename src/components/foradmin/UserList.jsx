"use client";

import { useEffect, useState } from "react";
import { Pencil, Search, ShieldOff, UserCog } from "lucide-react";
import { getUsers, deleteUser } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";
import useListQuery from "@/hooks/useListQuery";
import { useI18n } from "@/i18n";
import { usePreferences } from "@/preferences";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Select from "@/components/ui/Select";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import TablePagination from "@/components/ui/TablePagination";

export default function UserList({ onAdd, onEdit, refreshKey = 0 }) {
  const notify = useNotify();
  const { t } = useI18n();
  const { preferences } = usePreferences();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadUsersSafe = async () => {
      try {
        setLoading(true);
        const response = await getUsers();
        if (isMounted) setUsers(response.data || []);
      } catch (error) {
        console.error("ERROR AXIOS:", error);
        if (isMounted) notify.error(t("admin.users.deactivateError"));
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadUsersSafe();
    return () => {
      isMounted = false;
    };
  }, [refreshKey, reloadKey, notify, t]);

  const list = useListQuery(users, {
    pageSize: preferences.pageSize,
    text: (user) => `${user.username || ""} ${user.email || ""}`,
    active: (user) => Boolean(user.is_active),
  });

  const handleDeactivate = async () => {
    if (!pending) return;
    try {
      setBusy(true);
      await deleteUser(pending.id);
      notify.success(t("admin.users.deactivated"));
      setPending(null);
      setReloadKey((k) => k + 1);
    } catch (error) {
      console.error("Error desactivando usuario:", error.response?.data || error);
      notify.error(error.response?.data?.detail || t("admin.users.deactivateError"));
    } finally {
      setBusy(false);
    }
  };

  const filtrando = list.query !== "" || list.status !== "all";
  const vacio = !loading && list.filtered.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UserCog}
        title={t("admin.users.title")}
        description={t("admin.users.subtitle")}
        actions={
          <Button onClick={onAdd} icon={UserCog}>
            {t("admin.users.add")}
          </Button>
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
              placeholder={t("admin.users.search")}
              aria-label={t("admin.users.search")}
              className="min-h-10 w-full rounded-lg border border-line-strong bg-surface py-2 pl-9 pr-3 text-sm text-fg shadow-sm placeholder:text-fg-subtle focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-[var(--accent)]/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="users-status" className="sr-only">
              {t("common.status")}
            </label>
            <Select
              id="users-status"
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
          <p className="px-4 py-10 text-center text-sm text-fg-muted">{t("common.loading")}</p>
        ) : vacio ? (
          <div className="p-4">
            <EmptyState
              icon={users.length === 0 ? UserCog : Search}
              title={users.length === 0 ? t("admin.users.emptyTitle") : t("admin.lists.emptySearch")}
              description={
                users.length === 0 ? t("admin.users.emptyDesc") : t("admin.lists.emptySearchDesc")
              }
              action={
                users.length === 0 ? (
                  <Button onClick={onAdd} icon={UserCog}>
                    {t("admin.users.add")}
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
                <caption className="sr-only">{t("admin.users.title")}</caption>
                <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-fg-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.users.username")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("admin.users.email")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t("common.status")}
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      {t("common.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.paged.map((user) => (
                    <tr key={user.id} className="hover:bg-surface-muted">
                      <td className="px-4 py-3 font-medium text-fg">{user.username}</td>
                      <td className="px-4 py-3 text-fg-muted">
                        {user.email || (
                          <span className="italic text-fg-subtle">{t("common.noEmail")}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={user.is_active ? "positive" : "negative"} dot>
                          {user.is_active ? t("status.activo") : t("status.inactivo")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={Pencil}
                            onClick={() => onEdit(user.id)}
                            aria-label={t("common.edit")}
                            title={t("common.edit")}
                          />
                          <Button
                            size="sm"
                            variant="danger"
                            icon={ShieldOff}
                            onClick={() => setPending(user)}
                            disabled={!user.is_active}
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

            <div className="divide-y divide-line md:hidden">
              {list.paged.map((user) => (
                <article key={user.id} className="data-card space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-fg">{user.username}</p>
                      <p className="text-sm text-fg-muted">{user.email || t("common.noEmail")}</p>
                    </div>
                    <Badge variant={user.is_active ? "positive" : "negative"} dot>
                      {user.is_active ? t("status.activo") : t("status.inactivo")}
                    </Badge>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Pencil}
                      onClick={() => onEdit(user.id)}
                    >
                      {t("common.edit")}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      icon={ShieldOff}
                      onClick={() => setPending(user)}
                      disabled={!user.is_active}
                    >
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
        onConfirm={handleDeactivate}
        busy={busy}
        title={t("admin.users.confirmTitle")}
        description={t("admin.users.confirmBody", { name: pending?.username })}
        confirmLabel={t("common.remove")}
      />
    </div>
  );
}
