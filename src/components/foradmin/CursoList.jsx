"use client";
import { useState, useEffect } from "react";
import { getCursos, deleteCurso } from "@/api/cursos";
import { useNotify } from "@/hooks/useNotify";

export default function CursoList({ onAdd, onEdit, refreshKey = 0 }) {
  const notify = useNotify();
  const [cursos, setCursos] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadCursos = async () => {
      try {
        const response = await getCursos();
        if (isMounted) {
          setCursos(response.data);
        }
      } catch (error) {
        console.error("ERROR AXIOS:", error);
      }
    };

    loadCursos();

    return () => {
      isMounted = false;
    };
  }, [refreshKey, reloadKey]);

  const handleDelete = async (curso) => {
    const ok = window.confirm(
      `¿Dar de baja el curso "${curso.nombre_curso}" (${curso.codigo_curso})? El registro no se borra: se oculta y sus matrículas y notas también quedan dadas de baja.`
    );
    if (!ok) return;

    try {
      setBusyId(curso.id_curso);
      await deleteCurso(curso.id_curso);
      notify.success("Curso dado de baja. El registro se conservó.");
      setReloadKey((k) => k + 1);
    } catch (error) {
      console.error("Error dando de baja el curso:", error.response?.data || error);
      notify.error(error.response?.data?.detail || "No se pudo dar de baja el curso.");
    } finally {
      setBusyId(null);
    }
  };


  return (
    <div className="mt-8 container mx-auto px-4">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-gray-800">Lista de cursos</h1>
          <p className="text-sm text-gray-500">Administra los cursos, su periodo y los créditos.</p>
        </div>
        <button
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg shadow transition duration-300"
        >
          Nuevo curso +
        </button>
      </div>

      {/* Grid de tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cursos.map((curso) => (
          <div
            key={curso.id_curso}
            className="bg-white rounded-lg shadow p-4 hover:scale-105 transition-transform duration-300 ease-in-out hover:shadow-lg"
          >
            <p className="text-sm text-gray-700 mb-1">
              <span className="font-bold">ID:</span> {curso.id_curso}
            </p>
            <p className="text-sm text-gray-700 mb-1">
              <span className="font-bold">Código:</span> {curso.codigo_curso}
            </p>
            <p className="text-sm text-gray-700 mb-1">
              <span className="font-bold">Nombre:</span> {curso.nombre_curso}
            </p>
            <p className="text-sm text-gray-700 mb-1">
              <span className="font-bold">Año:</span> {curso.year_curso}
            </p>
            <p className="text-sm text-gray-700 mb-3">
              <span className="font-bold">Semestre:</span> {curso.semestre_curso}
            </p>

            {/* Botones de acción */}
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(curso.id_curso)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm transition"
              >
                Editar
              </button>
              <button
                onClick={() => handleDelete(curso)}
                disabled={busyId === curso.id_curso}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                Dar de baja
              </button>
            </div>
          </div>
        ))}
        {cursos.length === 0 && (
          <p className="col-span-full rounded-lg border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500">
            No hay cursos registrados.
          </p>
        )}
      </div>
    </div>
  );
}