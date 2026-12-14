"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { getCurso, updateCurso, createCurso } from "@/api/cursos";
import { getTutors } from "@/api/tutors";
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
import { useI18n } from "@/i18n";

const STEP_FIELDS = {
  1: ["codigo_curso", "nombre_curso", "id_tutor"],
  2: ["year_curso", "semestre_curso", "creditos_curso", "book_precio", "examen_costo"],
};

const toNumberOrNull = (value) =>
  value === "" || value === undefined || value === null ? null : Number(value);

export default function CursoForm({ cursoId, onClose, onSuccess }) {
  const notify = useNotify();
  const { t, tList } = useI18n();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [tutors, setTutors] = useState([]);

  const steps = useMemo(() => tList("admin.forms.course.steps"), [tList]);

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
      codigo_curso: "",
      nombre_curso: "",
      year_curso: "",
      semestre_curso: "",
      creditos_curso: "",
      id_tutor: "",
      book_precio: "",
      examen_costo: "",
    },
    mode: "onTouched",
  });

  const codigo = useWatch({ control, name: "codigo_curso" });
  const handleClose = useDirtyClose(isDirty, onClose);

  useEffect(() => {
    let active = true;

    const loadTutors = async () => {
      try {
        const response = await getTutors();
        if (active) setTutors(response.data || []);
      } catch (error) {
        console.error("Error cargando tutores", error);
      }
    };

    loadTutors();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cursoId) return;

    const loadCurso = async () => {
      try {
        const response = await getCurso(cursoId);
        reset({
          codigo_curso: response.data.codigo_curso || "",
          nombre_curso: response.data.nombre_curso || "",
          year_curso: response.data.year_curso ?? "",
          semestre_curso: response.data.semestre_curso ?? "",
          creditos_curso: response.data.creditos_curso ?? "",
          id_tutor: response.data.id_tutor ?? "",
          book_precio: response.data.book_precio ?? "",
          examen_costo: response.data.examen_costo ?? "",
        });
      } catch (error) {
        console.error("Error cargando curso", error);
        notify.error(t("admin.forms.course.loadError"));
      }
    };

    loadCurso();
  }, [cursoId, reset, notify, t]);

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
      year_curso: toNumberOrNull(data.year_curso),
      semestre_curso: toNumberOrNull(data.semestre_curso),
      creditos_curso: toNumberOrNull(data.creditos_curso),
      id_tutor: data.id_tutor ? Number(data.id_tutor) : null,
      book_precio: toNumberOrNull(data.book_precio),
      examen_costo: toNumberOrNull(data.examen_costo),
    };

    try {
      if (cursoId) {
        await updateCurso(cursoId, payload);
        notify.success(t("admin.forms.course.updated"));
      } else {
        await createCurso(payload);
        notify.success(t("admin.forms.course.created"));
      }
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message, fieldKeys } = applyServerErrors(
        error,
        setError,
        t("admin.forms.course.saveError")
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
          title={t("admin.forms.course.section1")}
          description={t("admin.forms.course.section1Hint")}
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={t("admin.forms.course.code")}
              htmlFor="codigo_curso"
              required
              error={errors.codigo_curso?.message}
              hint={
                codigo
                  ? t("admin.forms.course.codeHint", { code: codigo.trim().toUpperCase() })
                  : undefined
              }
            >
              <Input
                id="codigo_curso"
                placeholder={t("admin.forms.course.codePlaceholder")}
                className="uppercase"
                invalid={Boolean(errors.codigo_curso)}
                {...register("codigo_curso", {
                  required: t("admin.forms.validation.codeRequired"),
                  maxLength: { value: 20, message: t("admin.forms.validation.codeMax") },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.course.name")}
              htmlFor="nombre_curso"
              required
              error={errors.nombre_curso?.message}
            >
              <Input
                id="nombre_curso"
                placeholder={t("admin.forms.course.namePlaceholder")}
                invalid={Boolean(errors.nombre_curso)}
                {...register("nombre_curso", {
                  required: t("admin.forms.validation.nameCourseRequired"),
                  maxLength: { value: 100, message: t("admin.forms.validation.nameCourseMax") },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.course.tutor")}
              htmlFor="id_tutor"
              required
              className="sm:col-span-2"
              hint={t("admin.forms.course.tutorHint")}
              error={errors.id_tutor?.message}
            >
              <Select
                id="id_tutor"
                invalid={Boolean(errors.id_tutor)}
                {...register("id_tutor", {
                  required: t("admin.forms.validation.tutorRequired"),
                })}
              >
                <option value="">{t("admin.forms.course.tutor")}</option>
                {tutors.map((tutor) => (
                  <option key={tutor.id_tutor} value={tutor.id_tutor} disabled={!tutor.is_active}>
                    {tutor.first_name} {tutor.last_name || ""}
                    {tutor.is_active ? "" : ` (${t("status.inactivo")})`}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </FormSection>
      ) : (
        <FormSection
          title={t("admin.forms.course.section2")}
          description={t("admin.forms.course.section2Hint")}
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field
              label={t("admin.forms.course.year")}
              htmlFor="year_curso"
              required
              error={errors.year_curso?.message}
            >
              <Input
                id="year_curso"
                type="number"
                min={2000}
                max={2100}
                step={1}
                placeholder="2026"
                invalid={Boolean(errors.year_curso)}
                {...register("year_curso", {
                  required: t("admin.forms.validation.yearRequired"),
                  min: { value: 2000, message: t("admin.forms.validation.yearMin") },
                  max: { value: 2100, message: t("admin.forms.validation.yearMax") },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.course.semester")}
              htmlFor="semestre_curso"
              required
              error={errors.semestre_curso?.message}
            >
              <Select
                id="semestre_curso"
                invalid={Boolean(errors.semestre_curso)}
                {...register("semestre_curso", {
                  required: t("admin.forms.validation.semesterRequired"),
                })}
              >
                <option value="">{t("common.select")}</option>
                <option value={1}>1</option>
                <option value={2}>2</option>
              </Select>
            </Field>

            <Field
              label={t("admin.forms.course.credits")}
              htmlFor="creditos_curso"
              required
              error={errors.creditos_curso?.message}
            >
              <Input
                id="creditos_curso"
                type="number"
                min={1}
                step={1}
                placeholder={t("admin.forms.course.creditsPlaceholder")}
                invalid={Boolean(errors.creditos_curso)}
                {...register("creditos_curso", {
                  required: t("admin.forms.validation.creditsRequired"),
                  min: { value: 1, message: t("admin.forms.validation.creditsMin") },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.course.bookPrice")}
              htmlFor="book_precio"
              hint={t("common.optional")}
              error={errors.book_precio?.message}
            >
              <Input
                id="book_precio"
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
                invalid={Boolean(errors.book_precio)}
                {...register("book_precio", {
                  min: { value: 0, message: t("admin.forms.validation.nonNegative") },
                })}
              />
            </Field>

            <Field
              label={t("admin.forms.course.examCost")}
              htmlFor="examen_costo"
              hint={t("common.optional")}
              error={errors.examen_costo?.message}
            >
              <Input
                id="examen_costo"
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
                invalid={Boolean(errors.examen_costo)}
                {...register("examen_costo", {
                  min: { value: 0, message: t("admin.forms.validation.nonNegative") },
                })}
              />
            </Field>
          </div>
        </FormSection>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === steps.length}
        isSubmitting={isSubmitting}
        submitLabel={cursoId ? t("common.saveChanges") : t("admin.forms.course.create")}
      />
    </form>
  );
}
