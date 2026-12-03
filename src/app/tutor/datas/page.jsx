"use client";

import React, { useEffect, useState } from "react";
import { getSession } from "@/api/getSession";
import axios from "axios";
import { useNotify } from "@/hooks/useNotify";

export default function MisDatosPage() {
  const [tutor, setTutor] = useState(null);
  const [editable, setEditable] = useState(false);
  const notify = useNotify();

  useEffect(() => {
    const loadTutor = async () => {
      try {
        const session = await getSession();
        if (!session?.user?.accessToken) {
          notify.error("No hay sesión activa");
          return;
        }

        const res = await axios.get(
          process.env.NEXT_PUBLIC_API_URL + "/tutors/me/",
          {
            headers: {
              Authorization: `Bearer ${session.user.accessToken}`,
            },
          }
        );

        setTutor(res.data);
      } catch (error) {
        console.error("Error cargando datos del tutor", error);
        notify.error("No se pudieron cargar tus datos");
      }
    };

    loadTutor();
  }, [notify]);

  const handleSave = async () => {
    try {
      const session = await getSession();
      if (!session?.user?.accessToken) {
        notify.error("No hay sesión activa");
        return;
      }

      await axios.put(
        process.env.NEXT_PUBLIC_API_URL + "/tutors/me/",
        tutor, // enviamos el objeto tutor actualizado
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
    setTutor({
      ...tutor,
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

        {!tutor ? (
          <p className="text-gray-600 text-center">
            No se encontraron datos del tutor.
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
                value={tutor.first_name || ""}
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
                value={tutor.last_name || ""}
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
                name="correo_tutor"
                value={tutor.correo_tutor || ""}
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
                  tutor.gender === "M"
                    ? "Masculino"
                    : tutor.gender === "F"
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
                value={tutor.is_active ? "Activo" : "Inactivo"}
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