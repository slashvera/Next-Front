"use client";
import { useForm, useWatch } from "react-hook-form";
import { getTutor, updateTutor, createTutor } from "@/api/tutors";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUsers } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";

export default function TutorForm({ tutorId, onSuccess }) {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const { success, error } = useNotify();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      gender: "",
      correo_tutor: "",
      user: "",
      is_active: true,
    },
  });

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await getUsers();
        setUsers(res.data);
      } catch (err) {
        console.error("Error cargando usuarios", err);
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    if (!tutorId) return;
    const loadTutor = async () => {
      try {
        const res = await getTutor(tutorId);
        reset({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          gender: res.data.gender || "",
          correo_tutor: res.data.correo_tutor || "",
          user: res.data.user || "",
          is_active: res.data.is_active ?? true,
        });
      } catch (err) {
        console.error("Error cargando tutor", err);
      }
    };
    loadTutor();
  }, [tutorId, reset]);

  const onSubmit = async (data) => {
    const { gender_display, id_tutor, ...payload } = data;
    payload.user = payload.user ? Number(payload.user) : null;
    try {
      if (tutorId) {
        await updateTutor(tutorId, payload);
        success("Tutor actualizado correctamente.");
      } else {
        await createTutor(payload);
        success("Tutor creado correctamente.");
      }
      onSuccess?.();
      router.refresh();
    } catch (err) {
      console.error("Error response:", err.response?.data);
      const serverErrors = err.response?.data;
      const fieldError =
        serverErrors?.correo_tutor?.[0] ||
        serverErrors?.user?.[0] ||
        serverErrors?.first_name?.[0] ||
        serverErrors?.last_name?.[0] ||
        serverErrors?.detail;
      error(fieldError ? String(fieldError) : "Error guardando tutor. Revisa los datos.");
    }
  };

  const isActive = useWatch({ control, name: "is_active" });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-center text-gray-800">{tutorId ? "Editar tutor" : "Nuevo tutor"}</h1>
        <p className="text-center text-sm text-gray-500">Completa los datos del tutor. Los campos con * son obligatorios.</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Nombre *</label>
        <input
          {...register("first_name", { required: "El nombre es obligatorio" })}
          placeholder="Ej. Mar?a"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.first_name && <p className="mt-1 text-sm text-red-500">{errors.first_name.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Apellido *</label>
        <input
          {...register("last_name", { required: "El apellido es obligatorio" })}
          placeholder="Ej. L?pez"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.last_name && <p className="mt-1 text-sm text-red-500">{errors.last_name.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">G?nero *</label>
        <select
          {...register("gender", { required: "Selecciona un g?nero" })}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Selecciona una opci?n</option>
          <option value="M">Masculino</option>
          <option value="F">Femenino</option>
          <option value="O">Otro</option>
        </select>
        {errors.gender && <p className="mt-1 text-sm text-red-500">{errors.gender.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Correo electr?nico *</label>
        <input
          {...register("correo_tutor", {
            required: "El correo es obligatorio",
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Ingresa un correo v?lido (ej. nombre@correo.com)" },
          })}
          type="email"
          placeholder="Ej. maria.lopez@correo.com"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.correo_tutor && <p className="mt-1 text-sm text-red-500">{errors.correo_tutor.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Usuario vinculado *</label>
        <select
          {...register("user", { required: "Selecciona un usuario" })}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Selecciona un usuario</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.username} {u.email ? `(${u.email})` : ""}</option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">Este usuario ser? la cuenta de acceso del tutor.</p>
        {errors.user && <p className="mt-1 text-sm text-red-500">{errors.user.message}</p>}
      </div>

      <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
        <input type="checkbox" {...register("is_active")} className="h-5 w-5 accent-blue-600" />
        <div>
          <span className="text-sm font-medium text-gray-700">Tutor activo</span>
          <p className="text-xs text-gray-500">Desact?valo si el tutor ya no debe aparecer como activo.</p>
        </div>
        <span className={`ml-auto rounded px-2 py-1 text-xs font-bold ${isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {isActive ? "ACTIVO" : "INACTIVO"}
        </span>
      </div>

      <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
        {isSubmitting ? "Guardando..." : tutorId ? "Guardar cambios" : "Crear tutor"}
      </button>
    </form>
  );
}
