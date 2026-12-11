"use client";
import { useForm, useWatch } from "react-hook-form";
import { createStudent, getStudent, updateStudent } from "@/api/students";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUsers } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";
import FormStepper from "@/components/ui/FormStepper";

const STEPS = ["Datos personales", "Contacto y cuenta"];

export default function StudentForm({ studentId, onSuccess }) {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [step, setStep] = useState(1);
  const notify = useNotify();

  const {
    register,
    handleSubmit,
    reset,
    control,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      correo_std: "",
      fecha_nac: "",
      city_std: "",
      gender: "",
      user: "",
      is_active: true,
    },
    mode: "onTouched",
  });

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await getUsers();
        setUsers(res.data || []);
      } catch (error) {
        console.error("Error cargando usuarios", error);
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    if (!studentId) return;
    const loadStudent = async () => {
      try {
        const res = await getStudent(studentId);
        reset({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          correo_std: res.data.correo_std || "",
          fecha_nac: res.data.fecha_nac || "",
          city_std: res.data.city_std || "",
          gender: res.data.gender || "",
          user: res.data.user || "",
          is_active: res.data.is_active ?? true,
        });
      } catch (error) {
        console.error("Error cargando estudiante", error);
      }
    };
    loadStudent();
  }, [studentId, reset]);

  const nextStep = async () => {
    const valid = await trigger(["first_name", "last_name", "gender"]);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      user: data.user ? Number(data.user) : null,
      correo_std: data.correo_std?.trim() || null,
      fecha_nac: data.fecha_nac || null,
      city_std: data.city_std || null,
      gender: data.gender || null,
    };
    try {
      if (studentId) {
        await updateStudent(studentId, payload);
        notify.success("¡Estudiante actualizado con éxito!");
      } else {
        await createStudent(payload);
        notify.success("¡Estudiante agregado correctamente!");
      }
      onSuccess?.();
      router.refresh();
    } catch (error) {
      console.error("Error response:", error.response?.data);
      const serverErrors = error.response?.data;
      const fieldError =
        serverErrors?.correo_std?.[0] ||
        serverErrors?.user?.[0] ||
        serverErrors?.first_name?.[0] ||
        serverErrors?.last_name?.[0] ||
        serverErrors?.detail ||
        serverErrors?.non_field_errors?.[0];
      if (fieldError) notify.error(String(fieldError));
      else notify.error("No se pudo guardar el estudiante. Revisa los datos.");
      // If server says name/last_name issue, go back to step 1
      if (serverErrors?.first_name || serverErrors?.last_name || serverErrors?.gender) setStep(1);
    }
  };

  const isActive = useWatch({ control, name: "is_active" });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-center text-gray-800">{studentId ? "Editar estudiante" : "Nuevo estudiante"}</h1>
        <p className="text-center text-sm text-gray-500">Completa la información en pasos. Los campos con * son obligatorios.</p>
      </div>

      <FormStepper steps={STEPS} currentStep={step} />

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nombre *</label>
            <input
              {...register("first_name", { required: "El nombre es obligatorio" })}
              placeholder="Ej. Juan"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.first_name && <p className="mt-1 text-sm text-red-500">{errors.first_name.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Apellido *</label>
            <input
              {...register("last_name", { required: "El apellido es obligatorio" })}
              placeholder="Ej. Pérez"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.last_name && <p className="mt-1 text-sm text-red-500">{errors.last_name.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Género *</label>
            <select
              {...register("gender", { required: "Selecciona un género" })}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecciona una opción</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
              <option value="O">Otro</option>
            </select>
            {errors.gender && <p className="mt-1 text-sm text-red-500">{errors.gender.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Fecha de nacimiento</label>
            <input
              {...register("fecha_nac")}
              type="date"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Opcional.</p>
          </div>

          <div className="flex justify-end pt-2">
            <button type="button" onClick={nextStep} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700">
              Siguiente
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Correo electrónico *</label>
            <input
              {...register("correo_std", {
                required: "El correo es obligatorio",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Ingresa un correo válido (ej. nombre@correo.com)" },
              })}
              type="email"
              placeholder="Ej. juan.perez@correo.com"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.correo_std && <p className="mt-1 text-sm text-red-500">{errors.correo_std.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Ciudad</label>
            <select {...register("city_std")} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Selecciona una ciudad (opcional)</option>
              <option value="Managua">Managua</option>
              <option value="Masaya">Masaya</option>
            </select>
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
            <p className="mt-1 text-xs text-gray-500">Este usuario será la cuenta de acceso del estudiante.</p>
            {errors.user && <p className="mt-1 text-sm text-red-500">{errors.user.message}</p>}
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <input type="checkbox" {...register("is_active")} className="h-5 w-5 accent-blue-600" />
            <div>
              <span className="text-sm font-medium text-gray-700">Estudiante activo</span>
              <p className="text-xs text-gray-500">Desactívalo si el estudiante ya no debe aparecer como activo.</p>
            </div>
            <span className={`ml-auto rounded px-2 py-1 text-xs font-bold ${isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
              {isActive ? "ACTIVO" : "INACTIVO"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-5 py-2 font-medium text-gray-700 hover:bg-gray-50">
              Atrás
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
              {isSubmitting ? "Guardando..." : studentId ? "Guardar cambios" : "Crear estudiante"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
