"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { getTutor, updateTutor, createTutor, getTutors } from "@/api/tutors";
import { getStudents } from "@/api/students";
import { getUsers } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";
import { useDirtyClose } from "@/hooks/useDirtyClose";
import { applyServerErrors } from "@/lib/formErrors";
import FormStepper from "@/components/ui/FormStepper";
import FormSection from "@/components/ui/FormSection";
import FormActions from "@/components/ui/FormActions";
import FormAlert from "@/components/ui/FormAlert";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CheckboxCard from "@/components/ui/CheckboxCard";
import SearchSelect from "@/components/ui/SearchSelect";
import { useI18n } from "@/i18n";

const STEP_FIELDS = {
  1: ["first_name", "last_name", "gender"],
  2: ["correo_tutor", "user"],
};

export default function TutorForm({ tutorId, onClose, onSuccess }) {
  const notify = useNotify();
  const { t, tList } = useI18n();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [users, setUsers] = useState([]);
  const [takenUserIds, setTakenUserIds] = useState(new Set());
  const [currentUser, setCurrentUser] = useState(null);

  const steps = useMemo(() => tList("admin.forms.tutor.steps"), [tList]);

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
      first_name: "",
      last_name: "",
      gender: "",
      correo_tutor: "",
      user: "",
      is_active: true,
    },
    mode: "onTouched",
  });

  const isActive = useWatch({ control, name: "is_active" });
  const handleClose = useDirtyClose(isDirty, onClose);

  useEffect(() => {
    let active = true;

    const loadRelations = async () => {
      try {
        const [usersRes, studentsRes, tutorsRes] = await Promise.all([
          getUsers(),
          getStudents(),
          getTutors(),
        ]);
        if (!active) return;

        setUsers(usersRes.data || []);

        const taken = new Set();
        (tutorsRes.data || []).forEach((tutor) => {
          if (tutor.user != null) taken.add(Number(tutor.user));
        });
        (studentsRes.data || []).forEach((student) => {
          if (student.user != null) taken.add(Number(student.user));
        });
        setTakenUserIds(taken);
      } catch (error) {
        console.error("Error cargando cuentas y perfiles", error);
      }
    };

    loadRelations();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!tutorId) return;

    const loadTutor = async () => {
      try {
        const response = await getTutor(tutorId);
        reset({
          first_name: response.data.first_name || "",
          last_name: response.data.last_name || "",
          gender: response.data.gender || "",
          correo_tutor: response.data.correo_tutor || "",
          user: response.data.user ?? "",
          is_active: response.data.is_active ?? true,
        });
        setCurrentUser(response.data.user ?? null);
      } catch (error) {
        console.error("Error cargando tutor", error);
        notify.error(t("admin.forms.tutor.loadError"));
      }
    };

    loadTutor();
  }, [tutorId, reset, notify, t]);

  const userOptions = useMemo(() => {
    const taken = new Set(takenUserIds);
    if (currentUser != null) taken.delete(Number(currentUser));

    return users.map((user) => {
      const isTaken = taken.has(Number(user.id));
      return {
        value: String(user.id),
        label: user.username,
        hint: [
          user.email,
          isTaken
            ? t("admin.forms.validation.accountTaken")
            : t("admin.forms.validation.available"),
        ]
          .filter(Boolean)
          .join(" · "),
        searchText: user.email || "",
        disabled: isTaken,
      };
    });
  }, [users, takenUserIds, currentUser, t]);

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
      ...data,
      user: data.user ? Number(data.user) : null,
      correo_tutor: data.correo_tutor?.trim() || null,
      gender: data.gender || null,
    };

    try {
      if (tutorId) {
        await updateTutor(tutorId, payload);
        notify.success(t("admin.forms.tutor.updated"));
      } else {
        await createTutor(payload);
        notify.success(t("admin.forms.tutor.created"));
      }
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message, fieldKeys } = applyServerErrors(
        error,
        setError,
        t("admin.forms.tutor.saveError")
      );
      setFormError(message);
      if (fieldKeys.some((key) => STEP_FIELDS[2].includes(key))) setStep(2);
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
        <FormSection
          title={t("admin.forms.tutor.section1")}
          description={t("admin.forms.tutor.section1Hint")}
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={t("admin.forms.tutor.firstName")}
              htmlFor="first_name"
              required
              error={errors.first_name?.message}
            >
              <Input
                id="first_name"
                placeholder={t("admin.forms.tutor.firstNamePlaceholder")}
                autoComplete="given-name"
                invalid={Boolean(errors.first_name)}
                {...register("first_name", {
                  required: t("admin.forms.validation.nameRequired"),
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.tutor.lastName")}
              htmlFor="last_name"
              required
              error={errors.last_name?.message}
            >
              <Input
                id="last_name"
                placeholder={t("admin.forms.tutor.lastNamePlaceholder")}
                autoComplete="family-name"
                invalid={Boolean(errors.last_name)}
                {...register("last_name", {
                  required: t("admin.forms.validation.lastNameRequired"),
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.tutor.gender")}
              htmlFor="gender"
              required
              error={errors.gender?.message}
              className="sm:col-span-2"
            >
              <Select
                id="gender"
                invalid={Boolean(errors.gender)}
                {...register("gender", {
                  required: t("admin.forms.validation.genderRequired"),
                })}
              >
                <option value="">{t("common.select")}</option>
                <option value="M">{t("gender.Male")}</option>
                <option value="F">{t("gender.Female")}</option>
                <option value="O">{t("gender.Other")}</option>
              </Select>
            </Field>
          </div>
        </FormSection>
      ) : (
        <FormSection
          title={t("admin.forms.tutor.section2")}
          description={t("admin.forms.tutor.section2Hint")}
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={t("admin.forms.tutor.email")}
              htmlFor="correo_tutor"
              required
              error={errors.correo_tutor?.message}
            >
              <Input
                id="correo_tutor"
                type="email"
                autoComplete="email"
                placeholder={t("admin.forms.tutor.emailPlaceholder")}
                invalid={Boolean(errors.correo_tutor)}
                {...register("correo_tutor", {
                  required: t("admin.forms.validation.emailRequired"),
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t("admin.forms.validation.emailInvalid"),
                  },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.tutor.account")}
              htmlFor="user"
              required
              hint={t("admin.forms.tutor.accountHint")}
              error={errors.user?.message}
            >
              <Controller
                control={control}
                name="user"
                rules={{ required: t("admin.forms.validation.accountRequired") }}
                render={({ field }) => (
                  <SearchSelect
                    id="user"
                    value={field.value ?? ""}
                    onChange={(value) => field.onChange(value === "" ? "" : Number(value))}
                    onBlur={field.onBlur}
                    options={userOptions}
                    placeholder={t("admin.forms.tutor.accountPlaceholder")}
                    searchPlaceholder={t("admin.enrollment.searchStudent")}
                    emptyMessage={t("admin.forms.validation.accountEmpty")}
                    invalid={Boolean(errors.user)}
                  />
                )}
              />
            </Field>
          </div>

          <div className="mt-4">
            <CheckboxCard
              id="is_active"
              label={t("admin.forms.tutor.active")}
              hint={t("admin.forms.tutor.activeHint")}
              checked={isActive}
              {...register("is_active")}
            />
          </div>
        </FormSection>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === steps.length}
        isSubmitting={isSubmitting}
        submitLabel={tutorId ? t("common.saveChanges") : t("admin.forms.tutor.create")}
      />
    </form>
  );
}
