"use client";
import { useForm } from "react-hook-form";
import { getCurso, updateCurso, createCurso } from "@/api/cursos";
import { getTutors } from "@/api/tutors";
import { useEffect, useState } from "react";
import { useNotify } from "@/hooks/useNotify";
import FormStepper from "@/components/ui/FormStepper";

const STEPS = ["Datos del curso", "Detalles académicos"];

export default function CursoForm({ cursoId, onSuccess }) {
  const notify = useNotify();
  const [tutors, setTutors] = useState([]);
  const [step, setStep] = useState(1);

  const { register, handleSubmit, reset, trigger, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { codigo_curso: "", nombre_curso: "", year_curso: "", semestre_curso: "", creditos_curso: "", id_tutor: "" },
    mode: "onTouched",
  });

  useEffect(() => {
    const loadTutors = async () => {
      try { const res = await getTutors(); setTutors(res.data || []); }
      catch (error) { console.error("Error cargando tutores", error); }
    };
    loadTutors();
  }, []);

  useEffect(() => {
    if (!cursoId) return;
    const loadCurso = async () => {
      try {
        const res = await getCurso(cursoId);
        reset({
          codigo_curso: res.data.codigo_curso || "",
          nombre_curso: res.data.nombre_curso || "",
          year_curso: res.data.year_curso ?? "",
          semestre_curso: res.data.semestre_curso ?? "",
          creditos_curso: res.data.creditos_curso ?? "",
          id_tutor: res.data.id_tutor ?? "",
        });
      } catch (error) { console.error("Error cargando curso", error); }
    };
    loadCurso();
  }, [cursoId, reset]);

  const nextStep = async () => {
    const valid = await trigger(["codigo_curso", "nombre_curso"]);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      year_curso: data.year_curso ? Number(data.year_curso) : null,
      semestre_curso: data.semestre_curso ? Number(data.semestre_curso) : null,
      creditos_curso: data.creditos_curso ? Number(data.creditos_curso) : null,
      id_tutor: data.id_tutor ? Number(data.id_tutor) : null,
    };
    try {
      if (cursoId) { await updateCurso(cursoId, payload); notify.success("¡Curso actualizado con éxito!"); }
      else { await createCurso(payload); notify.success("¡Curso creado correctamente!"); }
      onSuccess?.();
    } catch (error) {
      console.error("Error guardando curso:", error.response?.data || error);
      const serverErrors = error.response?.data;
      const fieldError = serverErrors?.codigo_curso?.[0] || serverErrors?.nombre_curso?.[0] || serverErrors?.year_curso?.[0] || serverErrors?.semestre_curso?.[0] || serverErrors?.creditos_curso?.[0] || serverErrors?.id_tutor?.[0] || serverErrors?.detail || serverErrors?.non_field_errors?.[0];
      notify.error(fieldError ? String(fieldError) : "No se pudo guardar el curso. Revisa los datos.");
      if (serverErrors?.codigo_curso || serverErrors?.nombre_curso) setStep(1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-center text-gray-800">{cursoId ? "Editar curso" : "Nuevo curso"}</h1>
        <p className="text-center text-sm text-gray-500">Completa la información en pasos. Los campos con * son obligatorios.</p>
      </div>

      <FormStepper steps={STEPS} currentStep={step} />

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Código del curso *</label>
            <input {...register("codigo_curso", { required: "El código es obligatorio" })} placeholder="Ej. MAT-101" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.codigo_curso && <p className="mt-1 text-sm text-red-500">{errors.codigo_curso.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nombre del curso *</label>
            <input {...register("nombre_curso", { required: "El nombre es obligatorio" })} placeholder="Ej. Matemática básica" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.nombre_curso && <p className="mt-1 text-sm text-red-500">{errors.nombre_curso.message}</p>}
          </div>
          <div className="flex justify-end pt-2">
            <button type="button" onClick={nextStep} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700">Siguiente</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Año académico *</label>
            <input {...register("year_curso", { required: "El año académico es obligatorio", valueAsNumber: true, min: { value: 2000, message: "El año debe ser 2000 o mayor" }, max: { value: 2100, message: "El año debe ser 2100 o menor" } })} type="number" min={2000} max={2100} placeholder="Ej. 2026" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <p className="mt-1 text-xs text-gray-500">Año calendario en que se imparte (no la duración).</p>
            {errors.year_curso && <p className="mt-1 text-sm text-red-500">{errors.year_curso.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Semestre *</label>
            <select {...register("semestre_curso", { required: "Selecciona un semestre", valueAsNumber: true })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Selecciona el semestre</option>
              <option value={1}>1</option>
              <option value={2}>2</option>
            </select>
            {errors.semestre_curso && <p className="mt-1 text-sm text-red-500">{errors.semestre_curso.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Créditos *</label>
            <input {...register("creditos_curso", { required: "Los créditos son obligatorios", valueAsNumber: true, min: { value: 1, message: "Los créditos deben ser mayores que cero" } })} type="number" min={1} placeholder="Ej. 4" className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.creditos_curso && <p className="mt-1 text-sm text-red-500">{errors.creditos_curso.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Tutor asignado *</label>
            <select {...register("id_tutor", { required: "Selecciona un tutor" })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Selecciona un tutor</option>
              {tutors.map((tutor) => (<option key={tutor.id_tutor} value={tutor.id_tutor}>{tutor.first_name} {tutor.last_name || ""}</option>))}
            </select>
            {errors.id_tutor && <p className="mt-1 text-sm text-red-500">{errors.id_tutor.message}</p>}
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-5 py-2 font-medium text-gray-700 hover:bg-gray-50">Atrás</button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? "Guardando..." : cursoId ? "Guardar cambios" : "Crear curso"}</button>
          </div>
        </div>
      )}
    </form>
  );
}
