"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getMyStudent, updateMyStudent } from "@/api/students";
import { useNotify } from "@/hooks/useNotify";

export default function MisDatosPage() {
  const [loading, setLoading] = useState(true);
  const [editable, setEditable] = useState(false);
  const [student, setStudent] = useState(null);
  const notify = useNotify();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { first_name: "", last_name: "", correo_std: "", city_std: "", fecha_nac: "", gender: "O" },
  });

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const res = await getMyStudent();
        setStudent(res.data);
        reset({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          correo_std: res.data.correo_std || "",
          city_std: res.data.city_std || "",
          fecha_nac: res.data.fecha_nac || "",
          gender: res.data.gender || "O",
        });
      } catch (err) {
        console.error("Error cargando datos del estudiante", err);
        notify.error("No se pudieron cargar tus datos");
      } finally {
        setLoading(false);
      }
    };
    loadStudent();
  }, [notify, reset]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        correo_std: data.correo_std?.trim() || null,
        city_std: data.city_std?.trim() || null,
        fecha_nac: data.fecha_nac || null,
        gender: data.gender || null,
      };
      const res = await updateMyStudent(payload);
      setStudent(res.data);
      reset({
        first_name: res.data.first_name || "",
        last_name: res.data.last_name || "",
        correo_std: res.data.correo_std || "",
        city_std: res.data.city_std || "",
        fecha_nac: res.data.fecha_nac || "",
        gender: res.data.gender || "O",
      });
      notify.success("Datos actualizados correctamente");
      setEditable(false);
    } catch (err) {
      console.error("Error actualizando datos", err);
      const detail = err?.response?.data;
      const msg = detail && typeof detail === "object" ? Object.values(detail).flat().join(" ") : null;
      notify.error(msg || "No se pudieron actualizar tus datos");
    }
  };

  const onCancel = () => {
    if (student) {
      reset({
        first_name: student.first_name || "",
        last_name: student.last_name || "",
        correo_std: student.correo_std || "",
        city_std: student.city_std || "",
        fecha_nac: student.fecha_nac || "",
        gender: student.gender || "O",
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
            <p className="text-sm text-gray-500 mt-1">Actualiza tu informaci?n personal y de contacto.</p>
          </div>
          <div className="flex gap-2">
            {editable ? (
              <>
                <button type="button" onClick={handleSubmit(onSubmit)} disabled={isSubmitting} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300 disabled:opacity-60">
                  {isSubmitting ? "Guardando..." : "Guardar cambios"}
                </button>
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 duration-300">Cancelar</button>
              </>
            ) : (
              <button type="button" onClick={() => setEditable(true)} disabled={loading || !student} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 duration-300 disabled:opacity-60">Editar</button>
            )}
          </div>
        </div>

        {loading ? (
          <p className="text-gray-500 text-center py-10">Cargando datos...</p>
        ) : !student ? (
          <p className="text-gray-600 text-center py-10">No se encontraron datos del estudiante.</p>
        ) : (
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre</label>
              <input type="text" {...register("first_name", { required: "El nombre es obligatorio" })} readOnly={!editable} className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`} />
              {errors.first_name && <p className="mt-1 text-sm text-red-500">{errors.first_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Apellido</label>
              <input type="text" {...register("last_name", { required: "El apellido es obligatorio" })} readOnly={!editable} className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`} />
              {errors.last_name && <p className="mt-1 text-sm text-red-500">{errors.last_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Correo</label>
              <input type="email" {...register("correo_std", { pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Correo no v?lido" } })} readOnly={!editable} placeholder="Ej: juan.perez@correo.com" className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`} />
              {errors.correo_std && <p className="mt-1 text-sm text-red-500">{errors.correo_std.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Ciudad</label>
              <input type="text" {...register("city_std")} readOnly={!editable} placeholder="Ej: Managua" className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha de nacimiento</label>
              <input type="date" {...register("fecha_nac")} readOnly={!editable} className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">G?nero</label>
              <select {...register("gender")} disabled={!editable} className={`block w-full rounded-md border border-gray-300 shadow-sm p-2 ${editable ? "bg-white" : "bg-gray-100"}`}>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
                <option value="O">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Usuario de la cuenta</label>
              <input type="text" value={student.username || ""} readOnly className="block w-full rounded-md border border-gray-300 shadow-sm p-2 bg-gray-100" />
              <p className="mt-1 text-xs text-gray-500">Este dato lo gestiona el administrador.</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Correo de la cuenta</label>
              <input type="text" value={student.user_email || ""} readOnly className="block w-full rounded-md border border-gray-300 shadow-sm p-2 bg-gray-100" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
              <input type="text" value={student.is_active ? "Activo" : "Inactivo"} readOnly className="block w-full rounded-md border border-gray-300 shadow-sm p-2 bg-gray-100" />
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
