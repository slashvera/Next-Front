"use client";

import { useEffect, useMemo, useState } from "react";
import { getCursos } from "@/api/cursos";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";

export default function TutorCursosPage() {
  const [loading, setLoading] = useState(true);
  const [cursos, setCursos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, mRes, nRes] = await Promise.all([getCursos(), getMatriculas(), getNotas()]);
        setCursos(cRes.data || []);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando cursos del tutor", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const rows = useMemo(() => {
    return cursos
      .map((c) => {
        const mats = matriculas.filter((m) => m.id_curso === c.id_curso);
        const matIds = new Set(mats.map((m) => m.id_matricula));
        const notasCurso = notas.filter((n) => matIds.has(n.id_matricula));
        return { ...c, estudiantes: mats.length, notasRegistradas: notasCurso.length, pendientes: Math.max(mats.length - notasCurso.length, 0) };
      })
      .filter((c) => {
        const q = search.trim().toLowerCase();
        if (q && ![c.codigo_curso, c.nombre_curso].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (yearFilter && String(c.year_curso) !== String(yearFilter)) return false;
        if (semFilter && String(c.semestre_curso) !== String(semFilter)) return false;
        return true;
      });
  }, [cursos, matriculas, notas, search, yearFilter, semFilter]);

  const years = [...new Set(cursos.map((c) => c.year_curso).filter(Boolean))].sort((a,b)=>b-a);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Mis cursos</h1>
        <p className="text-sm text-gray-500 mt-1">Cursos asignados a tu cuenta. Esta vista es de solo lectura.</p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="C?digo o nombre del curso" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
        </div>
        <div className="w-full md:w-44">
          <label className="block text-sm font-medium text-gray-700 mb-1">A?o</label>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
            <option value="">Todos</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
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
        {loading ? <p className="p-6 text-gray-500">Cargando...</p> : rows.length === 0 ? <p className="p-6 text-gray-500">No tienes cursos asignados.</p> : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-left px-4 py-3">C?digo</th>
                <th className="text-left px-4 py-3">Curso</th>
                <th className="text-left px-4 py-3">A?o</th>
                <th className="text-left px-4 py-3">Semestre</th>
                <th className="text-left px-4 py-3">Cr?ditos</th>
                <th className="text-left px-4 py-3">Estudiantes</th>
                <th className="text-left px-4 py-3">Pendientes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id_curso} className="border-t">
                  <td className="px-4 py-3 font-medium text-gray-800">{c.codigo_curso || "-"}</td>
                  <td className="px-4 py-3">{c.nombre_curso}</td>
                  <td className="px-4 py-3">{c.year_curso}</td>
                  <td className="px-4 py-3">{c.semestre_curso}</td>
                  <td className="px-4 py-3">{c.creditos_curso}</td>
                  <td className="px-4 py-3">{c.estudiantes}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${c.pendientes > 0 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                      {c.pendientes}
                    </span>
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
