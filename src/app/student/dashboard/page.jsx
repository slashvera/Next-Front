"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getMatriculas } from "@/api/matriculas";
import { getNotas } from "@/api/notas";

function StatCard({ title, value, hint, tone = "bg-green-500" }) {
  return (
    <div className="bg-white rounded-xl shadow p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
      {hint ? <p className="text-xs text-gray-400 mt-2">{hint}</p> : null}
      <div className={`mt-3 h-1.5 w-12 rounded-full ${tone}`} />
    </div>
  );
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [notas, setNotas] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [mRes, nRes] = await Promise.all([getMatriculas(), getNotas()]);
        setMatriculas(mRes.data || []);
        setNotas(nRes.data || []);
      } catch (err) {
        console.error("Error cargando dashboard estudiante", err);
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

  const rows = useMemo(() => matriculas.map((m) => {
    const nota = notasByMatricula.get(m.id_matricula);
    const avg = nota?.promedio ?? null;
    return { ...m, nota, avg };
  }), [matriculas, notasByMatricula]);

  const activas = rows.filter((r) => String(r.estado).toUpperCase() === "ACTIVA");
  const promedios = rows.map((r) => r.avg).filter((v) => v !== null && v !== undefined).map(Number);
  const promedioGeneral = promedios.length ? (promedios.reduce((a, b) => a + b, 0) / promedios.length).toFixed(2) : "-";
  const pendientes = rows.filter((r) => r.avg === null || r.avg === undefined);
  const creditos = activas.reduce((sum, r) => sum + Number(r.curso_creditos || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mi panel</h1>
        <p className="text-sm text-gray-500 mt-1">Resumen de tus cursos y calificaciones.</p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Cursos activos" value={loading ? "..." : activas.length} hint="Matrículas activas" tone="bg-green-500" />
        <StatCard title="Créditos inscritos" value={loading ? "..." : creditos} hint="En cursos activos" tone="bg-blue-500" />
        <StatCard title="Promedio general" value={loading ? "..." : promedioGeneral} hint="Promedio de notas registradas" tone="bg-emerald-500" />
        <StatCard title="Notas pendientes" value={loading ? "..." : pendientes.length} hint="Cursos sin nota registrada" tone="bg-amber-500" />
      </section>

      <section className="bg-white p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Mis cursos</h2>
          <Link href="/student/cursos" className="text-sm text-green-700 hover:underline">Ver todos</Link>
        </div>
        {loading ? <p className="text-gray-500">Cargando...</p> : rows.length === 0 ? <p className="text-gray-500">Aún no estás inscrito en cursos.</p> : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="text-left px-4 py-3">Curso</th>
                  <th className="text-left px-4 py-3">Docente</th>
                  <th className="text-left px-4 py-3">Semestre</th>
                  <th className="text-left px-4 py-3">Estado</th>
                  <th className="text-left px-4 py-3">Promedio</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 6).map((r) => (
                  <tr key={r.id_matricula} className="border-t">
                    <td className="px-4 py-3 font-medium text-gray-800">{r.nombre_curso}</td>
                    <td className="px-4 py-3">{r.profesor_nombre || "Sin asignar"}</td>
                    <td className="px-4 py-3">{r.semestre}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs ${String(r.estado).toUpperCase() === "ACTIVA" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {String(r.estado).toUpperCase() === "ACTIVA" ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{r.avg ?? <span className="text-amber-600">Pendiente</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white p-6 rounded-xl shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Notas pendientes</h2>
          <Link href="/student/notas" className="text-sm text-green-700 hover:underline">Ver mis notas</Link>
        </div>
        {loading ? <p className="text-gray-500">Cargando...</p> : pendientes.length === 0 ? <p className="text-gray-500">No tienes notas pendientes.</p> : (
          <ul className="divide-y">
            {pendientes.slice(0, 6).map((r) => (
              <li key={r.id_matricula} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-800">{r.nombre_curso}</p>
                  <p className="text-sm text-gray-500">Semestre {r.semestre} · {r.profesor_nombre || "Sin docente asignado"}</p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">Pendiente</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
