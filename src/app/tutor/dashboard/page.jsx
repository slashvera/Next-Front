"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getCursos } from "@/api/cursos";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";

function StatCard({ title, value, hint }) {
  return (
    <div className="bg-white rounded-xl shadow p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
      {hint ? <p className="text-xs text-gray-400 mt-2">{hint}</p> : null}
    </div>
  );
}

export default function TeacherDashboard() {
  const [loading, setLoading] = useState(true);
  const [cursos, setCursos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, mRes, nRes] = await Promise.all([getCursos(), getMatriculas(), getNotas()]);
        setCursos(cRes.data || []);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando dashboard tutor", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const notasByMatricula = useMemo(() => new Set(notas.map((n) => n.id_matricula)), [notas]);

  const pendientes = useMemo(() => matriculas.filter((m) => !notasByMatricula.has(m.id_matricula)), [matriculas, notasByMatricula]);

  const cursosResumen = useMemo(() => {
    return cursos.map((c) => {
      const mats = matriculas.filter((m) => m.id_curso === c.id_curso);
      const pend = mats.filter((m) => !notasByMatricula.has(m.id_matricula)).length;
      return { ...c, estudiantes: mats.length, pendientes: pend };
    });
  }, [cursos, matriculas, notasByMatricula]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard del tutor</h1>
        <p className="text-sm text-gray-500 mt-1">Resumen de tus cursos, estudiantes y calificaciones.</p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Mis cursos" value={loading ? "..." : cursos.length} hint="Cursos asignados" />
        <StatCard title="Estudiantes matriculados" value={loading ? "..." : matriculas.length} hint="En tus cursos" />
        <StatCard title="Notas registradas" value={loading ? "..." : notas.length} hint="Registros de nota" />
        <StatCard title="Pendientes por calificar" value={loading ? "..." : pendientes.length} hint="Matrículas sin nota" />
      </section>

      <section className="bg-white p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Mis cursos</h2>
          <Link href="/tutor/cursos" className="text-sm text-purple-700 hover:underline">Ver todos</Link>
        </div>
        {loading ? <p className="text-gray-500">Cargando...</p> : cursosResumen.length === 0 ? <p className="text-gray-500">No tienes cursos asignados.</p> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="text-left px-4 py-3">Curso</th>
                  <th className="text-left px-4 py-3">Año</th>
                  <th className="text-left px-4 py-3">Semestre</th>
                  <th className="text-left px-4 py-3">Estudiantes</th>
                  <th className="text-left px-4 py-3">Pendientes</th>
                  <th className="text-left px-4 py-3">Acción</th>
                </tr>
              </thead>
              <tbody>
                {cursosResumen.map((c) => (
                  <tr key={c.id_curso} className="border-t">
                    <td className="px-4 py-3 font-medium text-gray-800">{c.nombre_curso}</td>
                    <td className="px-4 py-3">{c.year_curso}</td>
                    <td className="px-4 py-3">{c.semestre_curso}</td>
                    <td className="px-4 py-3">{c.estudiantes}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs ${c.pendientes > 0 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>{c.pendientes}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/tutor/notas?curso=${c.id_curso}`} className="text-purple-700 hover:underline">Calificar</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Pendientes por calificar</h2>
          <Link href="/tutor/notas" className="text-sm text-purple-700 hover:underline">Ir a notas</Link>
        </div>
        {loading ? <p className="text-gray-500">Cargando...</p> : pendientes.length === 0 ? <p className="text-gray-500">No hay pendientes. ¡Todo al día!</p> : (
          <ul className="divide-y">
            {pendientes.slice(0, 6).map((m) => (
              <li key={m.id_matricula} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-800">{m.estudiante_nombre} {m.estudiante_apellido}</p>
                  <p className="text-sm text-gray-500">{m.nombre_curso} ? Semestre {m.semestre}</p>
                </div>
                <Link href={`/tutor/notas?curso=${m.id_curso}`} className="text-sm text-purple-700 hover:underline">Calificar</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
