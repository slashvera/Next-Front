"use client";
import { useForm, useWatch } from "react-hook-form";
import { createUser } from "@/api/users";
import { useRouter } from "next/navigation";
import { useNotify } from "@/hooks/useNotify";
import { useState } from "react";
import FormStepper from "@/components/ui/FormStepper";

const STEPS = ["Datos de cuenta", "Contrase?a"];

export default function UserCreateForm({ onClose, onSuccess }) {
  const router = useRouter();
  const notify = useNotify();
  const [step, setStep] = useState(1);

  const { register, handleSubmit, control, trigger, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { username: "", password: "", confirm_password: "", email: "", is_active: true },
    mode: "onTouched",
  });

  const password = useWatch({ control, name: "password" });
  const isActive = useWatch({ control, name: "is_active" });

  const nextStep = async () => {
    const valid = await trigger(["username", "email"]);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    try {
      await createUser(data);
      notify.success("Usuario creado correctamente.");
      onSuccess?.();
      onClose?.();
      router.refresh();
    } catch (error) {
      console.error("Error response:", error.response?.data);
      const serverErrors = error.response?.data;
      const fieldError = serverErrors?.username?.[0] || serverErrors?.password?.[0] || serverErrors?.email?.[0] || serverErrors?.detail || serverErrors?.non_field_errors?.[0];
      notify.error(fieldError ? String(fieldError) : "Error al crear usuario. Revisa los datos.");
      if (serverErrors?.username || serverErrors?.email) setStep(1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-center text-gray-800">Nuevo usuario</h1>
        <p className="text-center text-sm text-gray-500">Crea la cuenta en pasos. Luego podr?s vincularla a un estudiante o tutor.</p>
      </div>

      <FormStepper steps={STEPS} currentStep={step} />

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nombre de usuario *</label>
            <input {...register("username", { required: "El nombre de usuario es obligatorio" })} placeholder="Ej. juan.perez" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.username && <p className="mt-1 text-sm text-red-500">{errors.username.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Correo electr?nico</label>
            <input type="email" {...register("email", { pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Ingresa un correo v?lido" } })} placeholder="Ej. juan.perez@correo.com" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <p className="mt-1 text-xs text-gray-500">Opcional, pero recomendado.</p>
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <input type="checkbox" {...register("is_active")} className="h-5 w-5 accent-blue-600" />
            <div>
              <span className="text-sm font-medium text-gray-700">Usuario activo</span>
              <p className="text-xs text-gray-500">Permite que la cuenta pueda iniciar sesi?n.</p>
            </div>
            <span className={`ml-auto rounded px-2 py-1 text-xs font-bold ${isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{isActive ? "ACTIVO" : "INACTIVO"}</span>
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 bg-white px-5 py-2 font-semibold text-gray-700 hover:bg-gray-50">Cancelar</button>
            <button type="button" onClick={nextStep} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700">Siguiente</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Contrase?a *</label>
            <input type="password" {...register("password", { required: "La contrase?a es obligatoria", minLength: { value: 8, message: "M?nimo 8 caracteres" }, pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/, message: "Debe incluir may?scula, min?scula, n?mero y un car?cter especial (!@#$%^&*)" } })} placeholder="Ej. Segura123!" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <p className="mt-1 text-xs text-gray-500">M?nimo 8 caracteres, con may?scula, min?scula, n?mero y s?mbolo.</p>
            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Confirmar contrase?a *</label>
            <input type="password" {...register("confirm_password", { required: "Confirma la contrase?a", validate: (value) => value === password || "Las contrase?as no coinciden" })} placeholder="Repite la contrase?a" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.confirm_password && <p className="mt-1 text-sm text-red-500">{errors.confirm_password.message}</p>}
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-5 py-2 font-medium text-gray-700 hover:bg-gray-50">Atr?s</button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? "Guardando..." : "Crear usuario"}</button>
          </div>
        </div>
      )}
    </form>
  );
}
