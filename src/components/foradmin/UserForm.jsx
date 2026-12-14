"use client";

import { useEffect, useMemo, useState } from "react";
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
import { useI18n } from "@/i18n";

const STEP_FIELDS = {
  1: ["username", "email"],
  2: ["password", "confirm_password"],
};

export default function UserForm({ userId, onClose, onSuccess }) {
  const notify = useNotify();
  const { t, tList } = useI18n();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [changePassword, setChangePassword] = useState(false);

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
        notify.error(t("admin.forms.user.loadError"));
      }
    };

    loadUser();
  }, [userId, reset, notify, t]);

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
      notify.success(t("admin.forms.user.updated"));
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message } = applyServerErrors(
        error,
        setError,
        t("admin.forms.user.saveErrorEdit")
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
      <FormStepper steps={steps} currentStep={step} onStepClick={goToStep} />

      <FormAlert message={formError} />

      {step === 1 ? (
        <div className="mt-4 space-y-4">
          <Field
            label={t("admin.forms.user.username")}
            htmlFor="username"
            required
            error={errors.username?.message}
            hint={t("admin.forms.user.usernameHintEdit")}
          >
            <Input
              id="username"
              autoComplete="off"
              placeholder={t("admin.forms.user.usernamePlaceholder")}
              invalid={Boolean(errors.username)}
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
          <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                <KeyRound size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {t("admin.forms.user.changePassword")}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {changePassword
                    ? t("admin.forms.user.changePasswordHint")
                    : t("admin.forms.user.keepPasswordHint")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChangePassword((current) => !current)}
              className="shrink-0 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              {changePassword ? t("admin.forms.user.keep") : t("admin.forms.user.change")}
            </button>
          </div>

          {changePassword ? (
            <>
              <Field
                label={t("admin.forms.user.newPassword")}
                htmlFor="password"
                required
                error={errors.password?.message}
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
                label={t("admin.forms.user.confirmNewPassword")}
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
            </>
          ) : null}
        </div>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === steps.length}
        isSubmitting={isSubmitting}
        submitLabel={t("common.saveChanges")}
      />
    </form>
  );
}
