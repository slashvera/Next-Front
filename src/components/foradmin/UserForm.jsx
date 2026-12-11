"use client";
import { useForm, useWatch } from "react-hook-form";
import { createUser, updateUser, getUser } from "@/api/users";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useNotify } from "@/hooks/useNotify";
import FormStepper from "@/components/ui/FormStepper";

const STEPS = ["Datos de cuenta", "Seguridad"];

export default function UserForm({ userId, onSuccess }) {
  const router = useRouter();
  const notify = useNotify();
  const [step, setStep] = useState(1);
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  const { register, handleSubmit, reset, control, trigger, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { username: "", email: "", is_active: true, password: "", confirm_password: "" },
    mode: "onTouched",
  });

  const password = useWatch({ control, name: "password" });
  const isActive = useWatch({ control, name: "is_active" });

  useEffect(() => {
    if (!userId) return;
    const loadUser = async () => {
      try {
        const res = await getUser(userId);
        reset({ username: res.data.username ?? "", email: res.data.email ?? "", is_active: res.data.is_active ?? true, password: "", confirm_password: "" });
      } catch (error) {
        console.error("Error cargando el usuario", error);
        notify.error("Error cargando el usuario.");
      }
    };
    loadUser();
  }, [userId, reset, notify]);

  const nextStep = async () => {
    const valid = await trigger(["username", "email"]);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    const payload = { username: data.username, email: data.email, is_active: data.is_active };
    if (showPasswordFields) {
      payload.password = data.password;
      payload.confirm_password = data.confirm_password;
    }
    try {
      if (userId) {
        await updateUser(userId, payload);
        notify.success("Usuario actualizado correctamente.");
      } else {
        if (!showPasswordFields) { notify.warning("Para crear un usuario debes definir una contrase?a."); return; }
        await createUser(payload);
        notify.success("Usuario creado correctamente.");
      }
      router.refresh();
      onSuccess?.();
    } catch (error) {
      console.error("Error response:", error.response?.data);
      const serverErrors = error.response?.data;
      const fieldError = serverErrors?.username?.[0] || serverErrors?.password?.[0] || serverErrors?.email?.[0] || serverErrors?.detail || serverErrors?.non_field_errors?.[0];
      notify.error(fieldError ? String(fieldError) : "Error al guardar el usuario.");
      if (serverErrors?.username || serverErrors?.email) setStep(1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-center text-gray-800">{userId ? "Editar usuario" : "Nuevo usuario"}</h1>
        <p className="text-center text-sm text-gray-500">Actualiza los datos en pasos. La contrase?a solo se cambia si lo indicas.</p>
      </div>

      <FormStepper steps={STEPS} currentStep={step} />

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nombre de usuario *</label>
            <input placeholder="Ej. juan.perez" {...register("username", { required: "El nombre de usuario es obligatorio" })} className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.username && <p className="mt-1 text-sm text-red-500">{errors.username.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Correo electr?nico</label>
            <input placeholder="Ej. juan.perez@correo.com" type="email" {...register("email", { pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Ingresa un correo v?lido" } })} className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <input type="checkbox" {...register("is_active")} className="h-5 w-5 accent-blue-600" />
            <div>
              <span className="text-sm font-medium text-gray-700">Usuario activo</span>
              <p className="text-xs text-gray-500">Controla si la cuenta puede iniciar sesi?n.</p>
            </div>
            <span className={`ml-auto rounded px-2 py-1 text-xs font-bold ${isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{isActive ? "ACTIVO" : "INACTIVO"}</span>
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={() => router.refresh()} className="rounded-lg border border-gray-300 bg-white px-5 py-2 font-semibold text-gray-700 hover:bg-gray-50">Cancelar</button>
            <button type="button" onClick={nextStep} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700">Siguiente</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-medium text-gray-800">Contrase?a</p>
            <p className="mt-1 text-xs text-gray-500">{userId ? "D?jala como est? si no quieres cambiarla." : "Para crear un usuario debes definir una contrase?a."}</p>
            <button type="button" onClick={() => setShowPasswordFields((v) => !v)} className="mt-3 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">
              {showPasswordFields ? "No cambiar contrase?a" : (userId ? "Cambiar contrase?a" : "Definir contrase?a")}
            </button>
          </div>

          {showPasswordFields && (
            <div className="space-y-4 rounded-lg border border-gray-200 p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Nueva contrase?a *</label>
                <input type="password" {...register("password", { required: showPasswordFields ? "La contrase?a es obligatoria" : false, minLength: { value: 8, message: "M?nimo 8 caracteres" }, pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/, message: "Debe incluir may?scula, min?scula, n?mero y un car?cter especial (!@#$%^&*)" } })} placeholder="Ej. Segura123!" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Confirmar nueva contrase?a *</label>
                <input type="password" {...register("confirm_password", { required: showPasswordFields ? "Confirma la contrase?a" : false, validate: (value) => !showPasswordFields || value === password || "Las contrase?as no coinciden" })} placeholder="Repite la contrase?a" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errors.confirm_password && <p className="mt-1 text-sm text-red-500">{errors.confirm_password.message}</p>}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-5 py-2 font-medium text-gray-700 hover:bg-gray-50">Atr?s</button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? "Guardando..." : "Guardar cambios"}</button>
          </div>
        </div>
      )}
    </form>
  );
}
