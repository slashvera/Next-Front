"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getCursos } from "@/api/cursos";
import { getMatriculas } from "@/api/matriculas";
import { getNotas, createNota, updateNota } from "@/api/notas";
import { useNotify } from "@/hooks/useNotify";
import { useI18n } from "@/i18n";

const emptyDraft = { parcial_1: "", parcial_2: "", examen_final: "" };

const gradeFields = [
  { name: "parcial_1", labelKey: "tutor.grades.p1" },
  { name: "parcial_2", labelKey: "tutor.grades.p2" },
  { name: "examen_final", labelKey: "tutor.grades.final" },
];

function toInput(v) {
  return v === null || v === undefined ? "" : String(v);
}

function toPayloadNumber(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

function TutorNotasContent() {
  const notify = useNotify();
  const { t, formatNumber } = useI18n();
  const searchParams = useSearchParams();
  const cursoParam = searchParams.get("curso") || "";
  const [loading, setLoading] = useState(true);
  const [cursos, setCursos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [manualCurso, setManualCurso] = useState(null);
  const cursoFilter = manualCurso ?? cursoParam;
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [cRes, mRes, nRes] = await Promise.all([getCursos(), getMatriculas(), getNotas()]);
        if (!mounted) return;
        setCursos(cRes.data || []);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando notas", err);
        if (mounted) notify.error(t("tutor.grades.loadError"));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => { mounted = false; };
  }, [notify, t]);

  const notasByMatricula = useMemo(() => {
    const map = new Map();
    for (const n of notas) map.set(n.id_matricula, n);
    return map;
  }, [notas]);

  const rows = useMemo(() => {
    return matriculas
      .filter((m) => (cursoFilter ? String(m.id_curso) === String(cursoFilter) : true))
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula) || null;
        const key = m.id_matricula;
        const draft = drafts[key] || {
          parcial_1: nota ? toInput(nota.parcial_1) : "",
          parcial_2: nota ? toInput(nota.parcial_2) : "",
          examen_final: nota ? toInput(nota.examen_final) : "",
        };
        return { ...m, nota, draft, key };
      })
      .filter((r) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return [r.estudiante_nombre, r.estudiante_apellido, r.estudiante_correo, r.nombre_curso]
          .filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
      });
  }, [matriculas, cursoFilter, notasByMatricula, drafts, search]);

  const setDraft = (key, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || rows.find((r) => r.key === key)?.draft || emptyDraft), [field]: value },
    }));
  };

  const validateDraft = (draft) => {
    for (const field of ["parcial_1", "parcial_2", "examen_final"]) {
      const v = draft[field];
      if (v === "" || v === null || v === undefined) continue;
      const n = Number(v);
      if (Number.isNaN(n) || n < 0 || n > 100) return t("tutor.grades.invalidRange");
    }
    return null;
  };

  const saveRow = async (row) => {
    const draft = drafts[row.key] || row.draft;
    const errMsg = validateDraft(draft);
    if (errMsg) { notify.error(errMsg); return; }
    const payload = {
      id_matricula: row.id_matricula,
      parcial_1: toPayloadNumber(draft.parcial_1),
      parcial_2: toPayloadNumber(draft.parcial_2),
      examen_final: toPayloadNumber(draft.examen_final),
    };
    setSavingId(row.key);
    try {
      if (row.nota) {
        await updateNota(row.nota.id_nota, payload);
        notify.success(t("tutor.grades.savedUpdate"));
      } else {
        await createNota(payload);
        notify.success(t("tutor.grades.savedNew"));
      }
      const nRes = await getNotas();
      setNotas(nRes.data || []);
      setDrafts((prev) => { const next = { ...prev }; delete next[row.key]; return next; });
    } catch (err) {
      console.error("Error guardando nota", err);
      const detail = err?.response?.data;
      const msg = typeof detail === "string" ? detail : detail ? Object.values(detail).flat().join(" ") : null;
      notify.error(msg || t("tutor.grades.saveError"));
    } finally {
      setSavingId(null);
    }
  };

  const promedioDraft = (draft) => {
    const vals = ["parcial_1", "parcial_2", "examen_final"].map((k) => toPayloadNumber(draft[k])).filter((v) => v !== null);
    if (!vals.length) return "-";
    const average = vals.reduce((a, b) => a + b, 0) / vals.length;
    return formatNumber(average, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t("tutor.grades.title")}</h1>
        <p className="text-sm text-fg-subtle mt-1">{t("tutor.grades.subtitle")}</p>
      </div>

      <div className="bg-surface rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label htmlFor="tutor-grades-search" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.grades.search")}</label>
          <input
            id="tutor-grades-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("tutor.grades.searchPlaceholder")}
            className="w-full rounded-lg border border-line-strong px-3 py-2"
          />
        </div>
        <div className="w-full md:w-72">
          <label htmlFor="tutor-grades-course" className="block text-sm font-medium text-fg-muted mb-1">{t("tutor.grades.course")}</label>
          <select
            id="tutor-grades-course"
            value={cursoFilter}
            onChange={(e) => setManualCurso(e.target.value)}
            className="w-full rounded-lg border border-line-strong px-3 py-2 bg-surface"
          >
            <option value="">{t("tutor.grades.allCourses")}</option>
            {cursos.map((c) => (
              <option key={c.id_curso} value={c.id_curso}>
                {c.codigo_curso ? `${c.codigo_curso} - ` : ""}{c.nombre_curso}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow overflow-x-auto">
        {loading ? (<div className="space-y-2 p-4" aria-busy="true"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-4 w-2/3" /><div className="skeleton h-4 w-1/2" /></div>) : rows.length === 0 ? (
          <p className="p-6 text-fg-subtle">{t("tutor.grades.noData")}</p>
        ) : (
          <table className="min-w-full text-sm">
            <caption className="sr-only">{t("tutor.grades.title")}</caption>
            <thead className="bg-surface-muted text-fg-muted">
              <tr>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.grades.student")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.grades.course")}</th>
                {gradeFields.map((field) => (
                  <th key={field.name} scope="col" className="text-left px-4 py-3">{t(field.labelKey)}</th>
                ))}
                <th scope="col" className="text-left px-4 py-3">{t("tutor.grades.average")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.grades.state")}</th>
                <th scope="col" className="text-left px-4 py-3">{t("tutor.grades.action")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-t">
                  <td className="px-4 py-3">
                    <div className="font-medium text-fg">{row.estudiante_nombre} {row.estudiante_apellido}</div>
                    <div className="text-xs text-fg-subtle">{row.estudiante_correo || t("common.notAvailable")}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{row.nombre_curso}</div>
                    <div className="text-xs text-fg-subtle">{t("tutor.grades.semester")} {row.semestre}</div>
                  </td>
                  {gradeFields.map((field) => (
                    <td key={field.name} className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={row.draft[field.name]}
                        onChange={(e) => setDraft(row.key, field.name, e.target.value)}
                        aria-label={`${t(field.labelKey)} — ${row.estudiante_nombre} ${row.estudiante_apellido}`}
                        className="w-24 rounded border border-line-strong px-2 py-1"
                        placeholder={t("tutor.grades.placeholder")}
                      />
                    </td>
                  ))}
                  <td className="px-4 py-3 font-medium">{promedioDraft(row.draft)}</td>
                  <td className="px-4 py-3">
                    {row.nota ? (
                      <span className="inline-flex px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">{t("tutor.grades.registered")}</span>
                    ) : (
                      <span className="inline-flex px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-700">{t("tutor.grades.pending")}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => saveRow(row)}
                      disabled={savingId === row.key}
                      className="px-3 py-1.5 rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60"
                    >
                      {savingId === row.key ? t("common.saving") : row.nota ? t("tutor.grades.update") : t("tutor.grades.save")}
                    </button>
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

export default function TutorNotasPage() {
  const { t } = useI18n();
  return (
    <Suspense fallback={<div className="p-6"><div className="skeleton h-4 w-1/3 mb-3" /><div className="skeleton h-10 w-full" /></div>}>
      <TutorNotasContent />
    </Suspense>
  );
}
