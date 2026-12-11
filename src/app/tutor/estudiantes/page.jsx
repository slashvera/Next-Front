"use client";

import { useEffect, useMemo, useState } from "react";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";
import { getCursos } from "@/api/cursos";

export default function TutorEstudiantesPage() {
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [search, setSearch] = useState("");
  const [cursoFilter, setCursoFilter] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, nRes, cRes] = await Promise.all([getMatriculas(), getNotas(), getCursos()]);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
        setCursos(cRes.data || []);
      } catch (err) {
        console.error("Error cargando estudiantes", err);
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
      .filter((m) => (cursoFilter ? String(m.id_curso) === String(cursoFilter) : true))
      .filter((m) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return [m.estudiante_nombre, m.estudiante_apellido, m.estudiante_correo, m.nombre_curso]
          .filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
      })
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula);
        const promedio = nota?.promedio ?? null;
        return { ...m, promedio };
      });
  }, [matriculas, cursoFilter, search, notasByMatricula]);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Estudiantes</h1>
        <p className="text-sm text-gray-500 mt-1">Estudiantes matriculados en tus cursos.</p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre, correo o curso" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
        </div>
        <div className="w-full md:w-72">
          <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
          <select value={cursoFilter} onChange={(e) => setCursoFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
            <option value="">Todos mis cursos</option>
            {cursos.map((c) => (
              <option key={c.id_curso} value={c.id_curso}>{c.codigo_curso ? `${c.codigo_curso} - ` : ""}{c.nombre_curso}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        {loading ? <p className="p-6 text-gray-500">Cargando...</p> : rows.length === 0 ? <p className="p-6 text-gray-500">No hay estudiantes para mostrar.</p> : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-left px-4 py-3">Estudiante</th>
                <th className="text-left px-4 py-3">Correo</th>
                <th className="text-left px-4 py-3">Curso</th>
                <th className="text-left px-4 py-3">Semestre</th>
                <th className="text-left px-4 py-3">Estado matr?cula</th>
                <th className="text-left px-4 py-3">Promedio</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id_matricula} className="border-t">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.estudiante_nombre} {r.estudiante_apellido}</td>
                  <td className="px-4 py-3">{r.estudiante_correo || "-"}</td>
                  <td className="px-4 py-3">{r.nombre_curso}</td>
                  <td className="px-4 py-3">{r.semestre}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${String(r.estado).toUpperCase() === "ACTIVA" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                      {r.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">{r.promedio ?? <span className="text-amber-600">Sin nota</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
