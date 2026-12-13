"use client";

import { useEffect, useMemo, useState } from "react";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";

function statusFromNota(nota) {
  if (!nota) return { label: "Pendiente", cls: "bg-amber-100 text-amber-700" };
  const vals = [nota.parcial_1, nota.parcial_2, nota.examen_final].filter((v) => v !== null && v !== undefined);
  if (vals.length === 0) return { label: "Pendiente", cls: "bg-amber-100 text-amber-700" };
  const avg = vals.reduce((a, b) => a + Number(b), 0) / vals.length;
  if (avg >= 60) return { label: "Aprobado", cls: "bg-green-100 text-green-700" };
  return { label: "Reprobado", cls: "bg-red-100 text-red-700" };
}

export default function StudentNotasPage() {
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [search, setSearch] = useState("");
  const [semFilter, setSemFilter] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, nRes] = await Promise.all([getMatriculas(), getNotas()]);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando notas", err);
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

  const rows = useMemo(() => {
    return matriculas
      .filter((m) => {
        const q = search.trim().toLowerCase();
        if (q && ![m.nombre_curso, m.curso_codigo].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (semFilter && String(m.semestre) !== String(semFilter)) return false;
        return true;
      })
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula) || null;
        const st = statusFromNota(nota);
        return { ...m, nota, st };
      });
  }, [matriculas, notasByMatricula, search, semFilter]);

  const promedioGeneral = useMemo(() => {
    const vals = rows.map((r) => r.nota?.promedio).filter((v) => v !== null && v !== undefined);
    if (!vals.length) return null;
    return (vals.reduce((a, b) => a + Number(b), 0) / vals.length).toFixed(2);
  }, [rows]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Mis notas</h1>
          <p className="text-sm text-gray-500 mt-1">Consulta tus calificaciones por curso. Aprobado con promedio ? 60.</p>
        </div>
        <div className="bg-white rounded-xl shadow px-4 py-3">
          <p className="text-xs text-gray-500">Promedio general</p>
          <p className="text-2xl font-bold text-gray-800">{promedioGeneral ?? "-"}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Buscar curso</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre o código" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
        </div>
        <div className="w-full md:w-44">
          <label className="block text-sm font-medium text-gray-700 mb-1">Semestre</label>
          <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
            <option value="">Todos</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        {loading ? <p className="p-6 text-gray-500">Cargando...</p> : rows.length === 0 ? <p className="p-6 text-gray-500">No hay notas para mostrar.</p> : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-left px-4 py-3">Código</th>
                <th className="text-left px-4 py-3">Curso</th>
                <th className="text-left px-4 py-3">Semestre</th>
                <th className="text-left px-4 py-3">Parcial 1</th>
                <th className="text-left px-4 py-3">Parcial 2</th>
                <th className="text-left px-4 py-3">Examen final</th>
                <th className="text-left px-4 py-3">Promedio</th>
                <th className="text-left px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id_matricula} className="border-t">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.curso_codigo || "-"}</td>
                  <td className="px-4 py-3">{r.nombre_curso}</td>
                  <td className="px-4 py-3">{r.semestre}</td>
                  <td className="px-4 py-3">{r.nota?.parcial_1 ?? "-"}</td>
                  <td className="px-4 py-3">{r.nota?.parcial_2 ?? "-"}</td>
                  <td className="px-4 py-3">{r.nota?.examen_final ?? "-"}</td>
                  <td className="px-4 py-3 font-medium">{r.nota?.promedio ?? "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${r.st.cls}`}>{r.st.label}</span>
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
