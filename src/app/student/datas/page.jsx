"use client";

import React, { useEffect, useState } from "react";
import { getSession } from "@/api/getSession";
import axios from "axios";
import { useNotify } from "@/hooks/useNotify";

export default function MisDatosPage() {
  const [student, setStudent] = useState(null);
  const [editable, setEditable] = useState(false);
  const notify = useNotify();

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const session = await getSession();
        if (!session?.user?.accessToken) {
          notify.error("No hay sesi?n activa");
          return;
        }

        const res = await axios.get(
          process.env.NEXT_PUBLIC_API_URL + "/students/me/",
          {
            headers: {
              Authorization: `Bearer ${session.user.accessToken}`,
            },
          }
        );

        setStudent(res.data);
      } catch (error) {
        console.error("Error cargando datos del estudiante", error);
        notify.error("No se pudieron cargar tus datos");
      }
    };

    loadStudent();
  }, [notify]);

  const handleSave = async () => {
    try {
      const session = await getSession();
      if (!session?.user?.accessToken) {
        notify.error("No hay sesi?n activa");
        return;
      }

      await axios.put(
        process.env.NEXT_PUBLIC_API_URL + "/students/me/",
        student, // enviamos el objeto student actualizado
        {
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
          },
        }
      );

      notify.success("Datos actualizados correctamente");
      setEditable(false);
    } catch (error) {
      console.error("Error actualizando datos", error);
      notify.error("No se pudieron actualizar tus datos");
    }
  };

  const handleChange = (e) => {
    setStudent({
      ...student,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="flex min-h-screen justify-center items-start bg-gray-100 p-6">
      <main className="w-full max-w-3xl bg-white shadow-md rounded-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Datos personales</h1>
          <div className="flex gap-2">
            {editable ? (
              <>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300"
                >
                  Guardar cambios
                </button>
                <button
                  onClick={() => setEditable(false)}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 duration-300"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditable(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 duration-300"
              >
                Editar
              </button>
            )}
          </div>
        </div>

        {!student ? (
          <p className="text-gray-600 text-center">
            No se encontraron datos del estudiante.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Nombre
              </label>
              <input
                type="text"
                name="first_name"
                value={student.first_name || ""}
                onChange={handleChange}
                readOnly={!editable}
                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 ${
                  editable ? "bg-white" : "bg-gray-100"
                }`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Apellido
              </label>
              <input
                type="text"
                name="last_name"
                value={student.last_name || ""}
                onChange={handleChange}
                readOnly={!editable}
                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 ${
                  editable ? "bg-white" : "bg-gray-100"
                }`}
              />
            </div>

            {/* Correo */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Correo
              </label>
              <input
                type="text"
                name="correo_std"
                value={student.correo_std || ""}
                onChange={handleChange}
                readOnly={!editable}
                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 ${
                  editable ? "bg-white" : "bg-gray-100"
                }`}
              />
            </div>

            {/* Ciudad */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Ciudad
              </label>
              <input
                type="text"
                name="city_std"
                value={student.city_std || ""}
                onChange={handleChange}
                readOnly={!editable}
                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 ${
                  editable ? "bg-white" : "bg-gray-100"
                }`}
              />
            </div>

            {/* Fecha de nacimiento */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Fecha de nacimiento
              </label>
              <input
                type="text"
                name="fecha_nac"
                value={student.fecha_nac || ""}
                onChange={handleChange}
                readOnly={!editable}
                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 ${
                  editable ? "bg-white" : "bg-gray-100"
                }`}
              />
            </div>

            {/* Género */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Género
              </label>
              <input
                type="text"
                name="gender"
                value={
                  student.gender === "M"
                    ? "Masculino"
                    : student.gender === "F"
                    ? "Femenino"
                    : "Otro"
                }
                onChange={handleChange}
                readOnly={!editable}
                className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 ${
                  editable ? "bg-white" : "bg-gray-100"
                }`}
              />
            </div>

            {/* Estado */}
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Estado
              </label>
              <input
                type="text"
                name="is_active"
                value={student.is_active ? "Activo" : "Inactivo"}
                readOnly
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 bg-gray-100"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}