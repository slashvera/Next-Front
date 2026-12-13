"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getMatriculas, createMatricula } from "@/api/matriculas";
import { getCursos } from "@/api/cursos";
import { getNotas } from "@/api/notas";
import { getMyStudent } from "@/api/students";
import { useNotify } from "@/hooks/useNotify";

export default function CursosPage() {
  const notify = useNotify();
  const [tab, setTab] = useState("mis");
  const [loading, setLoading] = useState(true);
  const [matriculas, setMatriculas] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [notas, setNotas] = useState([]);
  const [me, setMe] = useState(null);
  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogYear, setCatalogYear] = useState("");
  const [catalogSem, setCatalogSem] = useState("");
  const [enrollingId, setEnrollingId] = useState(null);

  const reloadData = async () => {
    setLoading(true);
    try {
      const [mRes, cRes, nRes, meRes] = await Promise.all([getMatriculas(), getCursos(), getNotas(), getMyStudent()]);
      setMatriculas(mRes.data || []);
      setCursos(cRes.data || []);
      setNotas(nRes.data || []);
      setMe(meRes.data || null);
    } catch (err) {
      console.error("Error cargando cursos", err);
      notify.error("No se pudieron cargar los cursos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const [mRes, cRes, nRes, meRes] = await Promise.all([getMatriculas(), getCursos(), getNotas(), getMyStudent()]);
        if (!mounted) return;
        setMatriculas(mRes.data || []);
        setCursos(cRes.data || []);
        setNotas(nRes.data || []);
        setMe(meRes.data || null);
      } catch (err) {
        console.error("Error cargando cursos", err);
        if (mounted) notify.error("No se pudieron cargar los cursos");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => { mounted = false; };
  }, [notify]);

  const notasByMatricula = useMemo(() => {
    const map = new Map();
    for (const n of notas) map.set(n.id_matricula, n);
    return map;
  }, [notas]);

  const misCursos = useMemo(() => {
    return matriculas
      .map((m) => {
        const nota = notasByMatricula.get(m.id_matricula);
        return { ...m, promedio: nota?.promedio ?? null };
      })
      .filter((m) => {
        const q = search.trim().toLowerCase();
        if (q && ![m.nombre_curso, m.curso_codigo, m.profesor_nombre].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (estadoFilter && String(m.estado).toUpperCase() !== estadoFilter) return false;
        if (semFilter && String(m.semestre) !== String(semFilter)) return false;
        return true;
      });
  }, [matriculas, notasByMatricula, search, estadoFilter, semFilter]);

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        matriculas
          .filter((m) => String(m.estado).toUpperCase() === "ACTIVA")
          .map((m) => m.id_curso)
      ),
    [matriculas]
  );

  const catalogo = useMemo(() => {
    return cursos
      .filter((c) => !enrolledCourseIds.has(c.id_curso))
      .filter((c) => {
        const q = catalogSearch.trim().toLowerCase();
        if (q && ![c.nombre_curso, c.codigo_curso].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))) return false;
        if (catalogYear && String(c.year_curso) !== String(catalogYear)) return false;
        if (catalogSem && String(c.semestre_curso) !== String(catalogSem)) return false;
        return true;
      });
  }, [cursos, enrolledCourseIds, catalogSearch, catalogYear, catalogSem]);

  const years = [...new Set(cursos.map((c) => c.year_curso).filter(Boolean))].sort((a, b) => b - a);

  const handleEnroll = async (curso) => {
    if (!me?.id_std) {
      notify.error("No se encontró tu perfil de estudiante.");
      return;
    }
    const semestre = curso.semestre_curso || 1;
    const ok = window.confirm(`¿Inscribirte en "${curso.nombre_curso}" (semestre ${semestre})?`);
    if (!ok) return;
    setEnrollingId(curso.id_curso);
    try {
      const res = await createMatricula({ id_std: me.id_std, id_curso: curso.id_curso, semestre, estado: "ACTIVA" });
      notify.success(res.status === 200 ? "Matrícula reactivada correctamente." : "Inscripción realizada correctamente.");
      setTab("mis");
      await reloadData();
    } catch (err) {
      console.error("Error al inscribirse", err);
      const detail = err?.response?.data;
      const msg = typeof detail === "string" ? detail : detail ? Object.values(detail).flat().join(" ") : null;
      notify.error(msg || "No se pudo completar la inscripción");
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Mis cursos</h1>
        <p className="text-sm text-gray-500 mt-1">Consulta tus cursos inscritos o inscríbete en cursos disponibles.</p>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab("mis")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "mis" ? "bg-green-600 text-white" : "bg-white border text-gray-700"}`}>Mis cursos</button>
        <button onClick={() => setTab("catalogo")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "catalogo" ? "bg-green-600 text-white" : "bg-white border text-gray-700"}`}>Catálogo de cursos</button>
      </div>

      {tab === "mis" ? (
        <>
          <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Curso, código o docente" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div className="w-full md:w-44">
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select value={estadoFilter} onChange={(e) => setEstadoFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                <option value="">Todos</option>
                <option value="ACTIVA">Activa</option>
                <option value="INACTIVA">Inactiva</option>
              </select>
            </div>
            <div className="w-full md:w-36">
              <label className="block text-sm font-medium text-gray-700 mb-1">Semestre</label>
              <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                <option value="">Todos</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            {loading ? <p className="p-6 text-gray-500">Cargando...</p> : misCursos.length === 0 ? <p className="p-6 text-gray-500">No tienes cursos inscritos aún.</p> : (
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="text-left px-4 py-3">Código</th>
                    <th className="text-left px-4 py-3">Curso</th>
                    <th className="text-left px-4 py-3">Docente</th>
                    <th className="text-left px-4 py-3">Año</th>
                    <th className="text-left px-4 py-3">Semestre</th>
                    <th className="text-left px-4 py-3">Créditos</th>
                    <th className="text-left px-4 py-3">Estado</th>
                    <th className="text-left px-4 py-3">Promedio</th>
                  </tr>
                </thead>
                <tbody>
                  {misCursos.map((m) => (
                    <tr key={m.id_matricula} className="border-t">
                      <td className="px-4 py-3 font-medium text-gray-800">{m.curso_codigo || "-"}</td>
                      <td className="px-4 py-3">{m.nombre_curso}</td>
                      <td className="px-4 py-3">{m.profesor_nombre || "Sin asignar"}</td>
                      <td className="px-4 py-3">{m.curso_year ?? "-"}</td>
                      <td className="px-4 py-3">{m.semestre}</td>
                      <td className="px-4 py-3">{m.curso_creditos ?? "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs ${String(m.estado).toUpperCase() === "ACTIVA" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                          {String(m.estado).toUpperCase() === "ACTIVA" ? "Activa" : "Inactiva"}
                        </span>
                      </td>
                      <td className="px-4 py-3">{m.promedio ?? <span className="text-amber-600">Pendiente</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-3 md:items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Buscar curso</label>
              <input value={catalogSearch} onChange={(e) => setCatalogSearch(e.target.value)} placeholder="Nombre o código" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div className="w-full md:w-44">
              <label className="block text-sm font-medium text-gray-700 mb-1">Año</label>
              <select value={catalogYear} onChange={(e) => setCatalogYear(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                <option value="">Todos</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="w-full md:w-36">
              <label className="block text-sm font-medium text-gray-700 mb-1">Semestre</label>
              <select value={catalogSem} onChange={(e) => setCatalogSem(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                <option value="">Todos</option>
                <option value="1">1</option>
                <option value="2">2</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            {loading ? <p className="p-6 text-gray-500">Cargando...</p> : catalogo.length === 0 ? <p className="p-6 text-gray-500">No hay cursos disponibles para inscribirte.</p> : (
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="text-left px-4 py-3">Código</th>
                    <th className="text-left px-4 py-3">Curso</th>
                    <th className="text-left px-4 py-3">Año</th>
                    <th className="text-left px-4 py-3">Semestre</th>
                    <th className="text-left px-4 py-3">Créditos</th>
                    <th className="text-left px-4 py-3">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogo.map((c) => (
                    <tr key={c.id_curso} className="border-t">
                      <td className="px-4 py-3 font-medium text-gray-800">{c.codigo_curso || "-"}</td>
                      <td className="px-4 py-3">{c.nombre_curso}</td>
                      <td className="px-4 py-3">{c.year_curso}</td>
                      <td className="px-4 py-3">{c.semestre_curso}</td>
                      <td className="px-4 py-3">{c.creditos_curso}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEnroll(c)}
                          disabled={enrollingId === c.id_curso}
                          className="px-3 py-1.5 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                        >
                          {enrollingId === c.id_curso ? "Inscribiendo..." : "Inscribirme"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
