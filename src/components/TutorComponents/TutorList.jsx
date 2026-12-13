"use client";

import React, { useState, useEffect } from "react";
import { getTutors, deleteTutor } from "@/api/tutors";
import { useNotify } from "@/hooks/useNotify";

export default function TutorList({ onAdd, onEdit, refreshKey = 0 }) {
  const notify = useNotify();
  const [tutors, setTutors] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadTutors = async () => {
      try {
        const res = await getTutors();
        if (isMounted) setTutors(res.data || []);
      } catch (error) {
        console.error("Error cargando tutores:", error);
      }
    };
    loadTutors();
    return () => { isMounted = false; };
  }, [refreshKey, reloadKey]);

  const handleDelete = async (tutor) => {
    const nombre = `${tutor.first_name} ${tutor.last_name}`.trim();
    const ok = window.confirm(
      `¿Dar de baja a "${nombre}"? El registro no se borra: se oculta y sus cursos quedan sin tutor asignado.`
    );
    if (!ok) return;

    try {
      setBusyId(tutor.id_tutor);
      await deleteTutor(tutor.id_tutor);
      notify.success("Tutor dado de baja. El registro se conservó.");
      setReloadKey((k) => k + 1);
    } catch (error) {
      console.error("Error dando de baja al tutor:", error.response?.data || error);
      notify.error(error.response?.data?.detail || "No se pudo dar de baja al tutor.");
    } finally {
      setBusyId(null);
    }
  };


  return (
    <div className="mt-8 container mx-auto px-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-gray-800">Lista de tutores</h1>
          <p className="text-sm text-gray-500">Administra los tutores y su información de contacto.</p>
        </div>
        <button onClick={onAdd} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg shadow transition duration-300">
          Nuevo tutor +
        </button>
      </div>

      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-100 text-gray-500 uppercase text-xs border-b">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">No</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Código</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Nombre completo</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Correo</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Género</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Estado</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tutors.map((tutor, index) => (
              <tr key={tutor.id_tutor} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-700">{index + 1}</td>
                <td className="px-4 py-3 text-sm font-medium text-blue-600">TH-{tutor.id_tutor}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{tutor.first_name} {tutor.last_name}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{tutor.correo_tutor || <span className="text-gray-400 italic">Sin correo</span>}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{tutor.gender_display || tutor.gender || "-"}</td>
                <td className="px-4 py-3">
                  {tutor.is_active ? (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">Activo</span>
                  ) : (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">Inactivo</span>
                  )}
                </td>
                <td className="py-4 text-sm text-gray-700">
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(tutor.id_tutor)} className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg shadow-sm transition" title="Editar tutor">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(tutor)} disabled={busyId === tutor.id_tutor} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40" title="Dar de baja al tutor">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tutors.length === 0 && (
              <tr><td colSpan="7" className="px-4 py-6 text-center text-gray-500">No hay tutores registrados.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
