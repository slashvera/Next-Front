"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, GraduationCap, Plus, UserRound, Users } from "lucide-react";
import {
  getMatriculas,
  createMatricula,
  updateMatricula,
} from "@/api/matriculas";
import { getStudents } from "@/api/students";
import { getCursos } from "@/api/cursos";
import { useNotify } from "@/hooks/useNotify";
import Field from "@/components/ui/Field";
import Select from "@/components/ui/Select";
import SearchSelect from "@/components/ui/SearchSelect";
import { primaryButton, secondaryButton } from "@/components/ui/fieldStyles";

const emptyForm = { id_std: "", id_curso: "", semestre: "", estado: "ACTIVA" };

function SummaryCard({ icon, title, lines }) {
  return (
    <div className="flex gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{title}</p>
        {lines.map((line, index) => (
          <p
            key={index}
            className={`truncate ${index === 0 ? "text-sm font-medium text-gray-800" : "text-xs text-gray-500"}`}
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function EnrollmentPage() {
  const notify = useNotify();
  const [matriculas, setMatriculas] = useState([]);
  const [students, setStudents] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [estadoFilter, setEstadoFilter] = useState("");
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    let active = true;

    const loadAll = async () => {
      try {
        setLoading(true);
        const [matRes, stdRes, curRes] = await Promise.all([
          getMatriculas(),
          getStudents(),
          getCursos(),
        ]);
        if (!active) return;
        setMatriculas(matRes.data || []);
        setStudents(stdRes.data || []);
        setCursos(curRes.data || []);
      } catch (error) {
        console.error("Error cargando datos de matrícula:", error.response?.data || error);
        if (active) notify.error("No se pudieron cargar los datos. Intenta de nuevo.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadAll();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const studentOptions = useMemo(
    () =>
      students.map((student) => ({
        value: String(student.id_std),
        label: `${student.first_name} ${student.last_name || ""}`.trim(),
        hint: [student.correo_std, `ID ${student.id_std}`, student.is_active ? null : "Inactivo"]
          .filter(Boolean)
          .join(" · "),
        searchText: `${student.correo_std || ""} ${student.id_std}`,
      })),
    [students]
  );

  const cursoOptions = useMemo(
    () =>
      cursos.map((curso) => {
        const inscritos = matriculas.filter(
          (matricula) =>
            matricula.id_curso === curso.id_curso &&
            String(matricula.estado).toUpperCase() === "ACTIVA"
        ).length;

        return {
          value: String(curso.id_curso),
          label: `${curso.codigo_curso ? `${curso.codigo_curso} · ` : ""}${curso.nombre_curso}`,
          hint: [
            `Año ${curso.year_curso} · Semestre ${curso.semestre_curso}`,
            `${curso.creditos_curso} créditos`,
            `${inscritos} inscrito(s)`,
          ].join(" · "),
          searchText: curso.codigo_curso || "",
        };
      }),
    [cursos, matriculas]
  );

  const selectedStudent = students.find(
    (student) => String(student.id_std) === String(formData.id_std)
  );
  const selectedCurso = cursos.find(
    (curso) => String(curso.id_curso) === String(formData.id_curso)
  );

  const matriculaExistente = useMemo(() => {
    if (!formData.id_std || !formData.id_curso || !formData.semestre) return null;
    return (
      matriculas.find(
        (matricula) =>
          Number(matricula.id_std) === Number(formData.id_std) &&
          Number(matricula.id_curso) === Number(formData.id_curso) &&
          Number(matricula.semestre) === Number(formData.semestre)
      ) || null
    );
  }, [matriculas, formData]);

  const estaActiva = matriculaExistente
    ? String(matriculaExistente.estado).toUpperCase() === "ACTIVA"
    : false;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.id_std || !formData.id_curso || !formData.semestre) {
      notify.warning("Completa el estudiante, el curso y el semestre.");
      return;
    }

    if (estaActiva) {
      notify.warning("Ese estudiante ya tiene una matrícula activa en este curso y semestre.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await createMatricula({
        id_std: Number(formData.id_std),
        id_curso: Number(formData.id_curso),
        semestre: Number(formData.semestre),
        estado: formData.estado,
      });

      notify.success(
        response.status === 200
          ? "La matrícula estaba dada de baja y se reactivó correctamente."
          : "Matrícula registrada correctamente."
      );

      setFormData(emptyForm);
      const refreshed = await getMatriculas();
      setMatriculas(refreshed.data || []);
    } catch (error) {
      console.error("Error creando matrícula:", error.response?.data || error);
      const serverErrors = error.response?.data;
      const fieldError =
        serverErrors?.non_field_errors?.[0] ||
        serverErrors?.id_std?.[0] ||
        serverErrors?.id_curso?.[0] ||
        serverErrors?.semestre?.[0] ||
        serverErrors?.detail;
      notify.error(
        fieldError ? String(fieldError) : "No se pudo registrar la matrícula. Revisa los datos."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEstado = async (matricula, nuevoEstado) => {
    const accion = nuevoEstado === "INACTIVA" ? "dar de baja" : "dar de alta";
    const nombre = `${matricula.estudiante_nombre || ""} ${matricula.estudiante_apellido || ""}`.trim();
    const ok = window.confirm(
      `¿${nuevoEstado === "INACTIVA" ? "Dar de baja" : "Dar de alta"} la matrícula de ${nombre} en "${matricula.nombre_curso}"? El registro se conserva.`
    );
    if (!ok) return;

    try {
      setBusyId(matricula.id_matricula);
      await updateMatricula(matricula.id_matricula, { estado: nuevoEstado });
      notify.success(
        nuevoEstado === "INACTIVA" ? "Matrícula dada de baja." : "Matrícula dada de alta."
      );
      const refreshed = await getMatriculas();
      setMatriculas(refreshed.data || []);
    } catch (error) {
      console.error(`Error al ${accion} la matrícula:`, error.response?.data || error);
      notify.error(error.response?.data?.detail || `No se pudo ${accion} la matrícula.`);
    } finally {
      setBusyId(null);
    }
  };

  const filteredMatriculas = useMemo(() => {
    if (!estadoFilter) return matriculas;
    return matriculas.filter((matricula) => String(matricula.estado).toUpperCase() === estadoFilter);
  }, [matriculas, estadoFilter]);

  const activasCount = matriculas.filter(
    (matricula) => String(matricula.estado).toUpperCase() === "ACTIVA"
  ).length;

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de matrículas</h1>
          <p className="mt-1 text-sm text-gray-500">
            Inscribe estudiantes en un curso. Dar de baja conserva el registro y puede reactivarse.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-medium text-emerald-700">
            {activasCount} activa(s)
          </span>
          <span className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-600">
            {matriculas.length} en total
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Field
            label="Estudiante"
            htmlFor="id_std"
            required
            hint="Busca por nombre, correo o ID."
          >
            <SearchSelect
              id="id_std"
              value={formData.id_std}
              onChange={(value) => setFormData((current) => ({ ...current, id_std: value }))}
              options={studentOptions}
              placeholder="Selecciona un estudiante"
              searchPlaceholder="Nombre, correo o ID..."
              emptyMessage="No hay estudiantes que coincidan."
            />
          </Field>

          <Field
            label="Curso"
            htmlFor="id_curso"
            required
            hint="Muestra año, semestre, créditos e inscritos activos."
          >
            <SearchSelect
              id="id_curso"
              value={formData.id_curso}
              onChange={(value) =>
                setFormData((current) => {
                  const curso = cursos.find((item) => String(item.id_curso) === String(value));
                  return {
                    ...current,
                    id_curso: value,
                    semestre:
                      current.semestre || (curso ? String(curso.semestre_curso) : ""),
                  };
                })
              }
              options={cursoOptions}
              placeholder="Selecciona un curso"
              searchPlaceholder="Nombre o código del curso..."
              emptyMessage="No hay cursos que coincidan."
            />
          </Field>

          <Field label="Semestre" htmlFor="semestre" required>
            <Select
              id="semestre"
              value={formData.semestre}
              onChange={(event) =>
                setFormData((current) => ({ ...current, semestre: event.target.value }))
              }
            >
              <option value="">Selecciona el semestre</option>
              <option value="1">1</option>
              <option value="2">2</option>
            </Select>
          </Field>

          <Field label="Estado inicial" htmlFor="estado" required>
            <Select
              id="estado"
              value={formData.estado}
              onChange={(event) =>
                setFormData((current) => ({ ...current, estado: event.target.value }))
              }
            >
              <option value="ACTIVA">Activa</option>
              <option value="INACTIVA">Inactiva</option>
            </Select>
          </Field>
        </div>

        {selectedStudent || selectedCurso ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {selectedStudent ? (
              <SummaryCard
                icon={<UserRound size={18} aria-hidden="true" />}
                title="Estudiante"
                lines={[
                  `${selectedStudent.first_name} ${selectedStudent.last_name || ""}`.trim(),
                  selectedStudent.correo_std || "Sin correo registrado",
                  `ID ${selectedStudent.id_std}`,
                ]}
              />
            ) : null}

            {selectedCurso ? (
              <SummaryCard
                icon={<GraduationCap size={18} aria-hidden="true" />}
                title="Curso"
                lines={[
                  selectedCurso.nombre_curso,
                  `${selectedCurso.codigo_curso || "Sin código"} · Año ${selectedCurso.year_curso}`,
                  `${selectedCurso.creditos_curso} créditos · Semestre ${selectedCurso.semestre_curso}`,
                ]}
              />
            ) : null}
          </div>
        ) : null}

        {matriculaExistente ? (
          <div
            className={`mt-4 rounded-xl border p-3 text-sm ${
              estaActiva
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-blue-200 bg-blue-50 text-blue-800"
            }`}
          >
            {estaActiva ? (
              <p className="flex items-start gap-2">
                <Users size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                Ya existe una matrícula <strong>activa</strong> para este estudiante, curso y
                semestre. Para cambiarla, usa el botón &quot;Dar de baja&quot; en la tabla.
              </p>
            ) : (
              <p className="flex items-start gap-2">
                <CalendarDays size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                Ya existe una matrícula <strong>inactiva</strong> para este estudiante, curso y
                semestre. Al registrarla se reactivará ese mismo registro.
              </p>
            )}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting || estaActiva}
            className={primaryButton}
          >
            <Plus size={16} aria-hidden="true" />
            {submitting ? "Guardando..." : "Registrar matrícula"}
          </button>
          <button
            type="button"
            onClick={() => setFormData(emptyForm)}
            className={secondaryButton}
          >
            Limpiar
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <div>
            <h2 className="font-semibold text-gray-800">Matrículas registradas</h2>
            <p className="text-xs text-gray-500">
              {filteredMatriculas.length} de {matriculas.length} registro(s)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="estado-matricula" className="text-sm font-medium text-gray-700">
              Estado
            </label>
            <Select
              id="estado-matricula"
              value={estadoFilter}
              onChange={(event) => setEstadoFilter(event.target.value)}
              className="w-auto py-2"
            >
              <option value="">Todas</option>
              <option value="ACTIVA">Activas</option>
              <option value="INACTIVA">Inactivas</option>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">ID</th>
                <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Estudiante</th>
                <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Curso</th>
                <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Semestre</th>
                <th scope="col" className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Estado</th>
                <th scope="col" className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                    Cargando matrículas...
                  </td>
                </tr>
              ) : filteredMatriculas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                    No hay matrículas registradas.
                  </td>
                </tr>
              ) : (
                filteredMatriculas.map((matricula) => {
                  const activa = String(matricula.estado).toUpperCase() === "ACTIVA";
                  return (
                    <tr key={matricula.id_matricula} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-2.5 text-gray-700">{matricula.id_matricula}</td>
                      <td className="px-4 py-2.5 text-gray-700">
                        {matricula.estudiante_nombre} {matricula.estudiante_apellido}
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">{matricula.nombre_curso}</td>
                      <td className="px-4 py-2.5 text-gray-700">{matricula.semestre}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                            activa
                              ? "border-green-200 bg-green-100 text-green-700"
                              : "border-red-200 bg-red-100 text-red-700"
                          }`}
                        >
                          {activa ? "Activa" : "Inactiva"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleEstado(matricula, activa ? "INACTIVA" : "ACTIVA")}
                          disabled={busyId === matricula.id_matricula}
                          className={`rounded-lg px-3 py-1.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            activa ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {activa ? "Dar de baja" : "Dar de alta"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
