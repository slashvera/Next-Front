"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getCursos } from "@/api/cursos";
import { getMatriculas } from "@/api/matriculas";
import { getNotas, createNota, updateNota } from "@/api/notas";
import { useNotify } from "@/hooks/useNotify";

const emptyDraft = { parcial_1: "", parcial_2: "", examen_final: "" };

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
        if (mounted) notify.error("No se pudieron cargar los datos de notas");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => { mounted = false; };
  }, [notify]);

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
      if (Number.isNaN(n) || n < 0 || n > 100) return "Las notas deben estar entre 0 y 100.";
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
        notify.success("Nota actualizada.");
      } else {
        await createNota(payload);
        notify.success("Nota registrada.");
      }
      const nRes = await getNotas();
      setNotas(nRes.data || []);
      setDrafts((prev) => { const next = { ...prev }; delete next[row.key]; return next; });
    } catch (err) {
      console.error("Error guardando nota", err);
      const detail = err?.response?.data;
      const msg = typeof detail === "string" ? detail : detail ? Object.values(detail).flat().join(" ") : null;
      notify.error(msg || "No se pudo guardar la nota");
    } finally {
      setSavingId(null);
    }
  };

  const promedioDraft = (draft) => {
    const vals = ["parcial_1", "parcial_2", "examen_final"].map((k) => toPayloadNumber(draft[k])).filter((v) => v !== null);
    if (!vals.length) return "-";
    return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
  };

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Notas</h1>
        <p className="text-sm text-gray-500 mt-1">Registra y actualiza las notas de los estudiantes matriculados en tus cursos.</p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Buscar estudiante</label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nombre o correo"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
        <div className="w-full md:w-72">
          <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
          <select
            value={cursoFilter}
            onChange={(e) => setManualCurso(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
          >
            <option value="">Todos mis cursos</option>
            {cursos.map((c) => (
              <option key={c.id_curso} value={c.id_curso}>
                {c.codigo_curso ? `${c.codigo_curso} - ` : ""}{c.nombre_curso}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        {loading ? (
          <p className="p-6 text-gray-500">Cargando...</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-gray-500">No hay matr?culas para mostrar.</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-left px-4 py-3">Estudiante</th>
                <th className="text-left px-4 py-3">Curso</th>
                <th className="text-left px-4 py-3">Parcial 1</th>
                <th className="text-left px-4 py-3">Parcial 2</th>
                <th className="text-left px-4 py-3">Examen final</th>
                <th className="text-left px-4 py-3">Promedio</th>
                <th className="text-left px-4 py-3">Estado</th>
                <th className="text-left px-4 py-3">Acci?n</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-t">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{row.estudiante_nombre} {row.estudiante_apellido}</div>
                    <div className="text-xs text-gray-500">{row.estudiante_correo || "-"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{row.nombre_curso}</div>
                    <div className="text-xs text-gray-500">Semestre {row.semestre}</div>
                  </td>
                  {(["parcial_1", "parcial_2", "examen_final"]).map((field) => (
                    <td key={field} className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={row.draft[field]}
                        onChange={(e) => setDraft(row.key, field, e.target.value)}
                        className="w-24 rounded border border-gray-300 px-2 py-1"
                        placeholder="0-100"
                      />
                    </td>
                  ))}
                  <td className="px-4 py-3 font-medium">{promedioDraft(row.draft)}</td>
                  <td className="px-4 py-3">
                    {row.nota ? (
                      <span className="inline-flex px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Registrada</span>
                    ) : (
                      <span className="inline-flex px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-700">Pendiente</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => saveRow(row)}
                      disabled={savingId === row.key}
                      className="px-3 py-1.5 rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60"
                    >
                      {savingId === row.key ? "Guardando..." : row.nota ? "Actualizar" : "Guardar"}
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
  return (
    <Suspense fallback={<div className="p-6 text-gray-500">Cargando...</div>}>
      <TutorNotasContent />
    </Suspense>
  );
}
