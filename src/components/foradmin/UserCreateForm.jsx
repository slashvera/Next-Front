"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { createUser } from "@/api/users";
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

export default function UserCreateForm({ onClose, onSuccess }) {
  const notify = useNotify();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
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
    try {
      await createUser(data);
      notify.success("Usuario creado correctamente.");
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message } = applyServerErrors(
        error,
        setError,
        "No se pudo crear el usuario. Revisa los datos."
      );
      setFormError(message);
      if (error.response?.data?.username || error.response?.data?.email) setStep(1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <FormStepper
        steps={STEPS}
        currentStep={step}
        onStepClick={(target) => {
          setFormError(null);
          setStep(target);
        }}
      />

      <FormAlert message={formError} />

      {step === 1 ? (
        <div className="mt-4 space-y-4">
          <Field
            label="Nombre de usuario"
            htmlFor="username"
            required
            error={errors.username?.message}
            hint="Se usa para iniciar sesión. Ej. juan.perez"
          >
            <Input
              id="username"
              autoComplete="off"
              placeholder="juan.perez"
              invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? "username-error" : "username-hint"}
              {...register("username", {
                required: "El nombre de usuario es obligatorio",
                minLength: { value: 3, message: "Mínimo 3 caracteres" },
              })}
            />
          </Field>

          <Field
            label="Correo electrónico"
            htmlFor="email"
            error={errors.email?.message}
            hint="Opcional, pero recomendado para recuperar la cuenta."
          >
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
          <Field
            label="Contraseña"
            htmlFor="password"
            required
            error={errors.password?.message}
            hint="Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo."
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
            label="Confirmar contraseña"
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
                validate: (value) => value === password || "Las contraseñas no coinciden",
              })}
            />
          </Field>
        </div>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === STEPS.length}
        isSubmitting={isSubmitting}
        submitLabel="Crear usuario"
      />
    </form>
  );
}
