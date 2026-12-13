"use client";
import React, { useState, useEffect } from "react";
import { getStudents, deleteStudent } from "@/api/students";
import { useNotify } from "@/hooks/useNotify";

export default function StudentList({ onAdd, onEdit, refreshKey = 0 }) {
  const notify = useNotify();
  const [students, setStudents] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadStudents = async () => {
      try {
        const response = await getStudents();
        if (isMounted) setStudents(response.data || []);
      } catch (error) {
        console.error("ERROR AXIOS:", error);
      }
    };
    loadStudents();
    return () => { isMounted = false; };
  }, [refreshKey, reloadKey]);

  const handleDelete = async (student) => {
    const nombre = `${student.first_name} ${student.last_name}`.trim();
    const ok = window.confirm(
      `¿Dar de baja a "${nombre}"? El registro no se borra: se oculta y sus matrículas y notas también quedan dadas de baja.`
    );
    if (!ok) return;

    try {
      setBusyId(student.id_std);
      await deleteStudent(student.id_std);
      notify.success("Estudiante dado de baja. El registro se conservó.");
      setReloadKey((k) => k + 1);
    } catch (error) {
      console.error("Error dando de baja al estudiante:", error.response?.data || error);
      notify.error(error.response?.data?.detail || "No se pudo dar de baja al estudiante.");
    } finally {
      setBusyId(null);
    }
  };


  return (
    <div className="mt-8 container mx-auto px-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-gray-800">Lista de estudiantes</h1>
          <p className="text-sm text-gray-500">Administra los estudiantes registrados en el sistema.</p>
        </div>
        <button onClick={onAdd} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg shadow transition duration-300">
          Nuevo estudiante +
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
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Ciudad / Género</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase">Estado</th>
              <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {students.map((student, index) => (
              <tr key={student.id_std} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-700">{index + 1}</td>
                <td className="px-4 py-3 text-sm font-medium text-blue-600">ST-{student.id_std}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{student.first_name} {student.last_name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{student.correo_std || <span className="text-gray-400 italic">Sin correo</span>}</td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {student.city_std || "-"}{" "}
                  <span className="italic text-gray-400">({student.gender_display || student.gender || "-"})</span>
                </td>
                <td className="px-4 py-3">
                  {student.is_active ? (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">Activo</span>
                  ) : (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">Inactivo</span>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => onEdit(student.id_std)} className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg shadow-sm transition" title="Editar estudiante">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(student)} disabled={busyId === student.id_std} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40" title="Dar de baja al estudiante">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr><td colSpan="7" className="px-4 py-6 text-center text-gray-500">No hay estudiantes registrados.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
