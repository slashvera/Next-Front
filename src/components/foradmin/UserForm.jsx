"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { KeyRound } from "lucide-react";
import { getUser, updateUser } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";
import { useDirtyClose } from "@/hooks/useDirtyClose";
import { applyServerErrors } from "@/lib/formErrors";
import FormStepper from "@/components/ui/FormStepper";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import CheckboxCard from "@/components/ui/CheckboxCard";
import PasswordInput from "@/components/ui/PasswordInput";
import FormActions from "@/components/ui/FormActions";
import FormAlert from "@/components/ui/FormAlert";

const STEPS = ["Cuenta", "Seguridad"];
const STEP_FIELDS = {
  1: ["username", "email"],
  2: ["password", "confirm_password"],
};

const passwordRules = {
  required: "La contraseña es obligatoria",
  minLength: { value: 8, message: "Mínimo 8 caracteres" },
  pattern: {
    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
    message: "Debe incluir mayúscula, minúscula, número y un carácter especial",
  },
};

export default function UserForm({ userId, onClose, onSuccess }) {
  const notify = useNotify();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [changePassword, setChangePassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    trigger,
    setError,
    getFieldState,
    setFocus,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    defaultValues: {
      username: "",
      email: "",
      is_active: true,
      password: "",
      confirm_password: "",
    },
    mode: "onTouched",
  });

  const password = useWatch({ control, name: "password" });
  const isActive = useWatch({ control, name: "is_active" });
  const handleClose = useDirtyClose(isDirty, onClose);

  useEffect(() => {
    if (!userId) return;

    const loadUser = async () => {
      try {
        const response = await getUser(userId);
        reset({
          username: response.data.username ?? "",
          email: response.data.email ?? "",
          is_active: response.data.is_active ?? true,
          password: "",
          confirm_password: "",
        });
      } catch (error) {
        console.error("Error cargando el usuario", error);
        notify.error("No se pudo cargar el usuario.");
      }
    };

    loadUser();
  }, [userId, reset, notify]);

  const nextStep = async () => {
    setFormError(null);
    const fields = STEP_FIELDS[step];
    const valid = await trigger(fields);
    if (valid) {
      setStep((current) => Math.min(current + 1, STEPS.length));
      return;
    }
    const firstInvalid = fields.find((name) => getFieldState(name).invalid);
    if (firstInvalid) setFocus(firstInvalid);
  };

  const onSubmit = async (data) => {
    setFormError(null);
    const payload = {
      username: data.username,
      email: data.email,
      is_active: data.is_active,
    };

    if (changePassword) {
      payload.password = data.password;
      payload.confirm_password = data.confirm_password;
    }

    try {
      await updateUser(userId, payload);
      notify.success("Usuario actualizado correctamente.");
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message } = applyServerErrors(
        error,
        setError,
        "No se pudo guardar el usuario. Revisa los datos."
      );
      setFormError(message);
      if (error.response?.data?.username || error.response?.data?.email) setStep(1);
      if (error.response?.data?.password || error.response?.data?.confirm_password) {
        setStep(2);
      }
    }
  };

  const goToStep = (target) => {
    setFormError(null);
    setStep(target);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <FormStepper steps={STEPS} currentStep={step} onStepClick={goToStep} />

      <FormAlert message={formError} />

      {step === 1 ? (
        <div className="mt-4 space-y-4">
          <Field
            label="Nombre de usuario"
            htmlFor="username"
            required
            error={errors.username?.message}
            hint="Identificador de acceso del usuario."
          >
            <Input
              id="username"
              autoComplete="off"
              placeholder="juan.perez"
              invalid={Boolean(errors.username)}
              {...register("username", {
                required: "El nombre de usuario es obligatorio",
                minLength: { value: 3, message: "Mínimo 3 caracteres" },
              })}
            />
          </Field>

          <Field label="Correo electrónico" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="juan.perez@correo.com"
              invalid={Boolean(errors.email)}
              {...register("email", {
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Ingresa un correo válido",
                },
              })}
            />
          </Field>

          <CheckboxCard
            id="is_active"
            label="Cuenta activa"
            hint="Si está inactiva, el usuario no podrá iniciar sesión."
            checked={isActive}
            {...register("is_active")}
          />
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
            <div className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                <KeyRound size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-gray-800">Contraseña</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {changePassword
                    ? "Define una nueva contraseña para la cuenta."
                    : "Déjala como está si no quieres cambiarla."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChangePassword((current) => !current)}
              className="shrink-0 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              {changePassword ? "No cambiar" : "Cambiar"}
            </button>
          </div>

          {changePassword ? (
            <>
              <Field
                label="Nueva contraseña"
                htmlFor="password"
                required
                error={errors.password?.message}
              >
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  showStrength
                  placeholder="Ej. Segura123!"
                  invalid={Boolean(errors.password)}
                  {...register("password", passwordRules)}
                />
              </Field>

              <Field
                label="Confirmar nueva contraseña"
                htmlFor="confirm_password"
                required
                error={errors.confirm_password?.message}
              >
                <PasswordInput
                  id="confirm_password"
                  autoComplete="new-password"
                  placeholder="Repite la contraseña"
                  invalid={Boolean(errors.confirm_password)}
                  {...register("confirm_password", {
                    required: "Confirma la contraseña",
                    validate: (value) =>
                      value === password || "Las contraseñas no coinciden",
                  })}
                />
              </Field>
            </>
          ) : null}
        </div>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === STEPS.length}
        isSubmitting={isSubmitting}
        submitLabel="Guardar cambios"
      />
    </form>
  );
}
