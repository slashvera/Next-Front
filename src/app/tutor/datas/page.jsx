"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getMyTutor, updateMyTutor } from "@/api/tutors";
import { useNotify } from "@/hooks/useNotify";

export default function MisDatosPage() {
  const [loading, setLoading] = useState(true);
  const [editable, setEditable] = useState(false);
  const [tutor, setTutor] = useState(null);
  const notify = useNotify();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { first_name: "", last_name: "", correo_tutor: "", gender: "O" },
  });

  useEffect(() => {
    const loadTutor = async () => {
      try {
        const res = await getMyTutor();
        setTutor(res.data);
        reset({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          correo_tutor: res.data.correo_tutor || "",
          gender: res.data.gender || "O",
        });
      } catch (err) {
        console.error("Error cargando datos del tutor", err);
        notify.error("No se pudieron cargar tus datos");
      } finally {
        setLoading(false);
      }
    };
    loadTutor();
  }, [notify, reset]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        correo_tutor: data.correo_tutor?.trim() || null,
        gender: data.gender || null,
      };
      const res = await updateMyTutor(payload);
      setTutor(res.data);
      notify.success("Datos actualizados correctamente");
      setEditable(false);
    } catch (err) {
      console.error("Error actualizando datos", err);
      const detail = err?.response?.data;
      if (detail && typeof detail === "object") {
        const msg = Object.values(detail).flat().join(" ");
        notify.error(msg || "No se pudieron actualizar tus datos");
      } else {
        notify.error("No se pudieron actualizar tus datos");
      }
    }
  };

  const onCancel = () => {
    if (tutor) {
      reset({
        first_name: tutor.first_name || "",
        last_name: tutor.last_name || "",
        correo_tutor: tutor.correo_tutor || "",
        gender: tutor.gender || "O",
      });
    }
    setEditable(false);
  };

  return (
    <div className="flex min-h-screen justify-center items-start bg-gray-100 p-6">
      <main className="w-full max-w-3xl bg-white shadow-md rounded-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Mis datos</h1>
            <p className="text-sm text-gray-500 mt-1">Actualiza tu informaci?n de contacto y perfil.</p>
          </div>
          <div className="flex gap-2">
            {editable ? (
              <>
                <button
                  type="button"
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300 disabled:opacity-60"
                >
                  {isSubmitting ? "Guardando..." : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 duration-300"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setEditable(true)}
                disabled={loading || !tutor}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 duration-300 disabled:opacity-60"
              >
                Editar
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <p className="text-gray-500 text-center py-10">Cargando datos...</p>
        ) : !tutor ? (
          <p className="text-gray-600 text-center py-10">No se encontraron datos del tutor.</p>
        ) : (
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre</label>
              <input
                type="text"
                {...register("first_name", { required: "El nombre es obligatorio" })}
                readOnly={!editable}
                className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`}
              />
              {errors.first_name && <p className="mt-1 text-sm text-red-500">{errors.first_name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Apellido</label>
              <input
                type="text"
                {...register("last_name", { required: "El apellido es obligatorio" })}
                readOnly={!editable}
                className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`}
              />
              {errors.last_name && <p className="mt-1 text-sm text-red-500">{errors.last_name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Correo</label>
              <input
                type="email"
                {...register("correo_tutor", {
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Correo no v?lido" },
                })}
                readOnly={!editable}
                placeholder="Ej: maria.lopez@correo.com"
                className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`}
              />
              {errors.correo_tutor && <p className="mt-1 text-sm text-red-500">{errors.correo_tutor.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">G?nero</label>
              <select
                {...register("gender")}
                disabled={!editable}
                className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`}
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
                <option value="O">Otro</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Usuario de la cuenta</label>
              <input
                type="text"
                value={tutor.username || ""}
                readOnly
                className="block w-full rounded-md border border-gray-300 shadow-sm p-2 bg-gray-100"
              />
              <p className="mt-1 text-xs text-gray-500">Este dato lo gestiona el administrador.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Correo de la cuenta</label>
              <input
                type="text"
                value={tutor.user_email || ""}
                readOnly
                className="block w-full rounded-md border border-gray-300 shadow-sm p-2 bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
              <input
                type="text"
                value={tutor.is_active ? "Activo" : "Inactivo"}
                readOnly
                className="block w-full rounded-md border border-gray-300 shadow-sm p-2 bg-gray-100"
              />
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
