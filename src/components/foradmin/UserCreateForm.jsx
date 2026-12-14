"use client";

import { useMemo, useState } from "react";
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
import { useI18n } from "@/i18n";

const STEP_FIELDS = {
  1: ["username", "email"],
  2: ["password", "confirm_password"],
};

export default function UserCreateForm({ onClose, onSuccess }) {
  const notify = useNotify();
  const { t, tList } = useI18n();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);

  const steps = useMemo(() => tList("admin.forms.user.steps"), [tList]);
  const passwordRules = useMemo(
    () => ({
      required: t("admin.forms.validation.passwordRequired"),
      minLength: { value: 8, message: t("admin.forms.validation.passwordMin") },
      pattern: {
        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
        message: t("admin.forms.validation.passwordPattern"),
      },
    }),
    [t]
  );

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
      setStep((current) => Math.min(current + 1, steps.length));
      return;
    }
    const firstInvalid = fields.find((name) => getFieldState(name).invalid);
    if (firstInvalid) setFocus(firstInvalid);
  };

  const onSubmit = async (data) => {
    setFormError(null);
    try {
      await createUser(data);
      notify.success(t("admin.forms.user.created"));
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message } = applyServerErrors(
        error,
        setError,
        t("admin.forms.user.saveError")
      );
      setFormError(message);
      if (error.response?.data?.username || error.response?.data?.email) setStep(1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <FormStepper
        steps={steps}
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
            label={t("admin.forms.user.username")}
            htmlFor="username"
            required
            error={errors.username?.message}
            hint={t("admin.forms.user.usernameHint")}
          >
            <Input
              id="username"
              autoComplete="off"
              placeholder={t("admin.forms.user.usernamePlaceholder")}
              invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? "username-error" : "username-hint"}
              {...register("username", {
                required: t("admin.forms.validation.usernameRequired"),
                minLength: { value: 3, message: t("admin.forms.validation.usernameMin") },
              })}
            />
          </Field>

          <Field
            label={t("admin.forms.user.email")}
            htmlFor="email"
            error={errors.email?.message}
            hint={t("admin.forms.user.emailHint")}
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t("admin.forms.user.emailPlaceholder")}
              invalid={Boolean(errors.email)}
              {...register("email", {
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: t("admin.forms.validation.emailInvalid"),
                },
              })}
            />
          </Field>

          <CheckboxCard
            id="is_active"
            label={t("admin.forms.user.active")}
            hint={t("admin.forms.user.activeHint")}
            checked={isActive}
            {...register("is_active")}
          />
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <Field
            label={t("admin.forms.user.password")}
            htmlFor="password"
            required
            error={errors.password?.message}
            hint={t("admin.forms.user.passwordHint")}
          >
            <PasswordInput
              id="password"
              autoComplete="new-password"
              showStrength
              placeholder={t("admin.forms.user.passwordPlaceholder")}
              invalid={Boolean(errors.password)}
              {...register("password", passwordRules)}
            />
          </Field>

          <Field
            label={t("admin.forms.user.confirmPassword")}
            htmlFor="confirm_password"
            required
            error={errors.confirm_password?.message}
          >
            <PasswordInput
              id="confirm_password"
              autoComplete="new-password"
              placeholder={t("admin.forms.user.confirmRepeat")}
              invalid={Boolean(errors.confirm_password)}
              {...register("confirm_password", {
                required: t("admin.forms.validation.confirmRequired"),
                validate: (value) =>
                  value === password || t("admin.forms.validation.passwordsMismatch"),
              })}
            />
          </Field>
        </div>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === steps.length}
        isSubmitting={isSubmitting}
        submitLabel={t("admin.forms.user.create")}
      />
    </form>
  );
}
