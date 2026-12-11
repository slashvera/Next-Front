"use client";
import { useForm } from "react-hook-form";
import { getCurso, updateCurso, createCurso } from "@/api/cursos";
import { getTutors } from "@/api/tutors";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useNotify } from "@/hooks/useNotify";

export default function CursoForm({ cursoId, onSuccess }) {
  const router = useRouter();
  const notify = useNotify();
  const [tutors, setTutors] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      codigo_curso: "",
      nombre_curso: "",
      year_curso: "",
      semestre_curso: "",
      creditos_curso: "",
      id_tutor: "",
    },
  });

  useEffect(() => {
    const loadTutors = async () => {
      try {
        const res = await getTutors();
        setTutors(res.data);
      } catch (error) {
        console.error("Error cargando tutores", error);
      }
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
      } catch (error) {
        console.error("Error cargando curso", error);
      }
    };
    loadCurso();
  }, [cursoId, reset]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      year_curso: data.year_curso ? Number(data.year_curso) : null,
      semestre_curso: data.semestre_curso ? Number(data.semestre_curso) : null,
      creditos_curso: data.creditos_curso ? Number(data.creditos_curso) : null,
      id_tutor: data.id_tutor ? Number(data.id_tutor) : null,
    };

    try {
      if (cursoId) {
        await updateCurso(cursoId, payload);
        notify.success("?Curso actualizado con ?xito!");
      } else {
        await createCurso(payload);
        notify.success("?Curso creado correctamente!");
      }
      onSuccess?.();
    } catch (error) {
      console.error("Error guardando curso:", error.response?.data || error);
      const serverErrors = error.response?.data;
      const fieldError =
        serverErrors?.codigo_curso?.[0] ||
        serverErrors?.nombre_curso?.[0] ||
        serverErrors?.year_curso?.[0] ||
        serverErrors?.semestre_curso?.[0] ||
        serverErrors?.creditos_curso?.[0] ||
        serverErrors?.id_tutor?.[0] ||
        serverErrors?.detail ||
        serverErrors?.non_field_errors?.[0];

      if (fieldError) {
        notify.error(String(fieldError));
      } else {
        notify.error("No se pudo guardar el curso. Revisa los datos.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 shadow-lg rounded-lg p-6 bg-white">
      <h1 className="text-2xl font-bold text-center mb-4">Formulario de Cursos</h1>

      <div>
        <input
          {...register("codigo_curso", { required: "C?digo requerido" })}
          placeholder="C?digo del curso"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.codigo_curso && <p className="text-red-500 text-sm mt-1">{errors.codigo_curso.message}</p>}
      </div>

      <div>
        <input
          {...register("nombre_curso", { required: "Nombre requerido" })}
          placeholder="Nombre del curso"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.nombre_curso && <p className="text-red-500 text-sm mt-1">{errors.nombre_curso.message}</p>}
      </div>

      <div>
        <input
          {...register("year_curso", {
            required: "A?o acad?mico requerido",
            valueAsNumber: true,
            min: { value: 2000, message: "El a?o debe ser 2000 o mayor" },
            max: { value: 2100, message: "El a?o debe ser 2100 o menor" },
          })}
          type="number"
          min={2000}
          max={2100}
          placeholder="A?o acad?mico (ej. 2026)"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.year_curso && <p className="text-red-500 text-sm mt-1">{errors.year_curso.message}</p>}
      </div>

      <div>
        <select
          {...register("semestre_curso", { required: "Semestre requerido", valueAsNumber: true })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="">Seleccione semestre</option>
          <option value={1}>1</option>
          <option value={2}>2</option>
        </select>
        {errors.semestre_curso && <p className="text-red-500 text-sm mt-1">{errors.semestre_curso.message}</p>}
      </div>

      <div>
        <input
          {...register("creditos_curso", {
            required: "Cr?ditos requeridos",
            valueAsNumber: true,
            min: { value: 1, message: "Los cr?ditos deben ser mayores que cero" },
          })}
          type="number"
          min={1}
          placeholder="Cr?ditos"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.creditos_curso && <p className="text-red-500 text-sm mt-1">{errors.creditos_curso.message}</p>}
      </div>

      <div>
        <select
          {...register("id_tutor", { required: "Tutor requerido" })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="">Seleccione un tutor</option>
          {tutors.map((tutor) => (
            <option key={tutor.id_tutor} value={tutor.id_tutor}>
              {tutor.first_name}
            </option>
          ))}
        </select>
        {errors.id_tutor && <p className="text-red-500 text-sm mt-1">{errors.id_tutor.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
      >
        {isSubmitting ? "Guardando..." : "Guardar"}
      </button>
    </form>
  );
}
