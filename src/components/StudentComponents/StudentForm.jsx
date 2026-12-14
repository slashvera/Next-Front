"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { getStudent, createStudent, updateStudent, getStudents } from "@/api/students";
import { getTutors } from "@/api/tutors";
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
  1: ["first_name", "last_name", "gender", "fecha_nac"],
  2: ["correo_std", "city_std", "user"],
};

const CIUDADES = [
  "Managua",
  "Masaya",
  "Granada",
  "León",
  "Chinandega",
  "Estelí",
  "Matagalpa",
  "Jinotega",
  "Rivas",
  "Jinotepe",
  "Juigalpa",
  "Ocotal",
  "Somoto",
  "Bluefields",
  "Tipitapa",
  "Ciudad Sandino",
];

export default function StudentForm({ studentId, onClose, onSuccess }) {
  const notify = useNotify();
  const { t, tList } = useI18n();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [users, setUsers] = useState([]);
  const [takenUserIds, setTakenUserIds] = useState(new Set());
  const [currentUser, setCurrentUser] = useState(null);

  const steps = useMemo(() => tList("admin.forms.student.steps"), [tList]);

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
      correo_std: "",
      fecha_nac: "",
      city_std: "",
      gender: "",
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
        (studentsRes.data || []).forEach((student) => {
          if (student.user != null) taken.add(Number(student.user));
        });
        (tutorsRes.data || []).forEach((tutor) => {
          if (tutor.user != null) taken.add(Number(tutor.user));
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
    if (!studentId) return;

    const loadStudent = async () => {
      try {
        const response = await getStudent(studentId);
        reset({
          first_name: response.data.first_name || "",
          last_name: response.data.last_name || "",
          correo_std: response.data.correo_std || "",
          fecha_nac: response.data.fecha_nac || "",
          city_std: response.data.city_std || "",
          gender: response.data.gender || "",
          user: response.data.user ?? "",
          is_active: response.data.is_active ?? true,
        });
        setCurrentUser(response.data.user ?? null);
      } catch (error) {
        console.error("Error cargando estudiante", error);
        notify.error(t("admin.forms.student.loadError"));
      }
    };

    loadStudent();
  }, [studentId, reset, notify, t]);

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
      correo_std: data.correo_std?.trim() || null,
      fecha_nac: data.fecha_nac || null,
      city_std: data.city_std?.trim() || null,
      gender: data.gender || null,
    };

    try {
      if (studentId) {
        await updateStudent(studentId, payload);
        notify.success(t("admin.forms.student.updated"));
      } else {
        await createStudent(payload);
        notify.success(t("admin.forms.student.created"));
      }
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message, fieldKeys } = applyServerErrors(
        error,
        setError,
        t("admin.forms.student.saveError")
      );
      setFormError(message);
      if (fieldKeys.some((key) => STEP_FIELDS[1].includes(key))) setStep(1);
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
          title={t("admin.forms.student.section1")}
          description={t("admin.forms.student.section1Hint")}
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={t("admin.forms.student.firstName")}
              htmlFor="first_name"
              required
              error={errors.first_name?.message}
            >
              <Input
                id="first_name"
                placeholder={t("admin.forms.student.firstNamePlaceholder")}
                autoComplete="given-name"
                invalid={Boolean(errors.first_name)}
                {...register("first_name", {
                  required: t("admin.forms.validation.nameRequired"),
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.student.lastName")}
              htmlFor="last_name"
              required
              error={errors.last_name?.message}
            >
              <Input
                id="last_name"
                placeholder={t("admin.forms.student.lastNamePlaceholder")}
                autoComplete="family-name"
                invalid={Boolean(errors.last_name)}
                {...register("last_name", {
                  required: t("admin.forms.validation.lastNameRequired"),
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.student.gender")}
              htmlFor="gender"
              required
              error={errors.gender?.message}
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

            <Field
              label={t("admin.forms.student.birth")}
              htmlFor="fecha_nac"
              hint={t("admin.forms.student.birthHint")}
              error={errors.fecha_nac?.message}
            >
              <Input id="fecha_nac" type="date" {...register("fecha_nac")} />
            </Field>
          </div>
        </FormSection>
      ) : (
        <FormSection
          title={t("admin.forms.student.section2")}
          description={t("admin.forms.student.section2Hint")}
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={t("admin.forms.student.email")}
              htmlFor="correo_std"
              required
              error={errors.correo_std?.message}
            >
              <Input
                id="correo_std"
                type="email"
                autoComplete="email"
                placeholder={t("admin.forms.student.emailPlaceholder")}
                invalid={Boolean(errors.correo_std)}
                {...register("correo_std", {
                  required: t("admin.forms.validation.emailRequired"),
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t("admin.forms.validation.emailInvalid"),
                  },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.student.city")}
              htmlFor="city_std"
              hint={t("admin.forms.student.cityHint")}
              error={errors.city_std?.message}
            >
              <Input
                id="city_std"
                list="ciudades-nicaragua"
                placeholder={t("admin.forms.student.cityPlaceholder")}
                {...register("city_std")}
              />
              <datalist id="ciudades-nicaragua">
                {CIUDADES.map((ciudad) => (
                  <option key={ciudad} value={ciudad} />
                ))}
              </datalist>
            </Field>

            <Field
              label={t("admin.forms.student.account")}
              htmlFor="user"
              required
              className="sm:col-span-2"
              hint={t("admin.forms.student.accountHint")}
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
                    placeholder={t("admin.forms.student.accountPlaceholder")}
                    searchPlaceholder={t("common.searchPlaceholder")}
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
              label={t("admin.forms.student.active")}
              hint={t("admin.forms.student.activeHint")}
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
        submitLabel={
          studentId ? t("common.saveChanges") : t("admin.forms.student.create")
        }
      />
    </form>
  );
}
