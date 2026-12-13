"use client";

import { useEffect, useState } from "react";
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

const STEPS = ["Identificación", "Detalles y costos"];
const STEP_FIELDS = {
  1: ["codigo_curso", "nombre_curso", "id_tutor"],
  2: ["year_curso", "semestre_curso", "creditos_curso", "book_precio", "examen_costo"],
};

const toNumberOrNull = (value) =>
  value === "" || value === undefined || value === null ? null : Number(value);

export default function CursoForm({ cursoId, onClose, onSuccess }) {
  const notify = useNotify();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [tutors, setTutors] = useState([]);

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
        notify.error("No se pudo cargar el curso.");
      }
    };

    loadCurso();
  }, [cursoId, reset, notify]);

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
        notify.success("Curso actualizado correctamente.");
      } else {
        await createCurso(payload);
        notify.success("Curso creado correctamente.");
      }
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message, fieldKeys } = applyServerErrors(
        error,
        setError,
        "No se pudo guardar el curso. Revisa los datos."
      );
      setFormError(message);
      if (fieldKeys.some((key) => STEP_FIELDS[1].includes(key))) setStep(1);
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
        <FormSection
          title="Identificación del curso"
          description="Código y nombre con los que aparecerá en matrículas y actas."
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Código del curso"
              htmlFor="codigo_curso"
              required
              error={errors.codigo_curso?.message}
              hint={codigo ? `Se guardará como "${codigo.trim().toUpperCase()}"` : undefined}
            >
              <Input
                id="codigo_curso"
                placeholder="Ej. MAT-101"
                className="uppercase"
                invalid={Boolean(errors.codigo_curso)}
                {...register("codigo_curso", {
                  required: "El código es obligatorio",
                  maxLength: { value: 20, message: "Máximo 20 caracteres" },
                })}
              />
            </Field>

            <Field
              label="Nombre del curso"
              htmlFor="nombre_curso"
              required
              error={errors.nombre_curso?.message}
            >
              <Input
                id="nombre_curso"
                placeholder="Ej. Matemática básica"
                invalid={Boolean(errors.nombre_curso)}
                {...register("nombre_curso", {
                  required: "El nombre es obligatorio",
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                })}
              />
            </Field>

            <Field
              label="Tutor asignado"
              htmlFor="id_tutor"
              required
              className="sm:col-span-2"
              hint="Los tutores inactivos no se pueden asignar."
              error={errors.id_tutor?.message}
            >
              <Select
                id="id_tutor"
                invalid={Boolean(errors.id_tutor)}
                {...register("id_tutor", { required: "Selecciona un tutor" })}
              >
                <option value="">Selecciona un tutor</option>
                {tutors.map((tutor) => (
                  <option
                    key={tutor.id_tutor}
                    value={tutor.id_tutor}
                    disabled={!tutor.is_active}
                  >
                    {tutor.first_name} {tutor.last_name || ""}
                    {tutor.is_active ? "" : " (inactivo)"}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </FormSection>
      ) : (
        <FormSection
          title="Detalles académicos y costos"
          description="Periodo, carga académica y costos asociados al curso."
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field
              label="Año académico"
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
                  required: "El año académico es obligatorio",
                  min: { value: 2000, message: "El año debe ser 2000 o mayor" },
                  max: { value: 2100, message: "El año debe ser 2100 o menor" },
                })}
              />
            </Field>

            <Field
              label="Semestre"
              htmlFor="semestre_curso"
              required
              error={errors.semestre_curso?.message}
            >
              <Select
                id="semestre_curso"
                invalid={Boolean(errors.semestre_curso)}
                {...register("semestre_curso", { required: "Selecciona un semestre" })}
              >
                <option value="">Selecciona</option>
                <option value={1}>1</option>
                <option value={2}>2</option>
              </Select>
            </Field>

            <Field
              label="Créditos"
              htmlFor="creditos_curso"
              required
              error={errors.creditos_curso?.message}
            >
              <Input
                id="creditos_curso"
                type="number"
                min={1}
                step={1}
                placeholder="Ej. 4"
                invalid={Boolean(errors.creditos_curso)}
                {...register("creditos_curso", {
                  required: "Los créditos son obligatorios",
                  min: { value: 1, message: "Debe ser mayor que cero" },
                })}
              />
            </Field>

            <Field
              label="Precio del libro (C$)"
              htmlFor="book_precio"
              hint="Opcional."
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
                  min: { value: 0, message: "No puede ser negativo" },
                })}
              />
            </Field>

            <Field
              label="Costo del examen (C$)"
              htmlFor="examen_costo"
              hint="Opcional."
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
                  min: { value: 0, message: "No puede ser negativo" },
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
        isLast={step === STEPS.length}
        isSubmitting={isSubmitting}
        submitLabel={cursoId ? "Guardar cambios" : "Crear curso"}
      />
    </form>
  );
}
