"use client";

import { useState, useEffect, useMemo } from "react";
import { getMatriculas, createMatricula, updateMatricula } from "@/api/matriculas";
import { getStudents } from "@/api/students";
import { getCursos } from "@/api/cursos";
import { useNotify } from "@/hooks/useNotify";

export default function EnrollmentPage() {
  const notify = useNotify();
  const [matriculas, setMatriculas] = useState([]);
  const [students, setStudents] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [estadoFilter, setEstadoFilter] = useState("");

  const [studentQuery, setStudentQuery] = useState("");
  const [courseQuery, setCourseQuery] = useState("");
  const [formData, setFormData] = useState({
    id_std: "",
    id_curso: "",
    semestre: "",
    estado: "ACTIVA",
  });

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      try {
        setLoading(true);
        const [matRes, stdRes, curRes] = await Promise.all([getMatriculas(), getStudents(), getCursos()]);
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
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const full = `${s.first_name || ""} ${s.last_name || ""}`.toLowerCase();
      const correo = (s.correo_std || "").toLowerCase();
      const id = String(s.id_std || "");
      return full.includes(q) || correo.includes(q) || id.includes(q);
    });
  }, [students, studentQuery]);

  const filteredCursos = useMemo(() => {
    const q = courseQuery.trim().toLowerCase();
    if (!q) return cursos;
    return cursos.filter((c) => {
      const nombre = (c.nombre_curso || "").toLowerCase();
      const codigo = (c.codigo_curso || "").toLowerCase();
      return nombre.includes(q) || codigo.includes(q);
    });
  }, [cursos, courseQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.id_std || !formData.id_curso || !formData.semestre) {
      notify.warning("Completa el estudiante, el curso y el semestre.");
      return;
    }
    const payload = {
      id_std: Number(formData.id_std),
      id_curso: Number(formData.id_curso),
      semestre: Number(formData.semestre),
      estado: formData.estado,
    };
    try {
      setSubmitting(true);
      const res = await createMatricula(payload);
      // El backend reactiva una matrícula inactiva existente (200) en lugar de duplicarla (201).
      notify.success(
        res.status === 200
          ? "La matrícula estaba dada de baja y se reactivó correctamente."
          : "Matrícula registrada correctamente."
      );
      setFormData({ id_std: "", id_curso: "", semestre: "", estado: "ACTIVA" });
      setStudentQuery("");
      setCourseQuery("");
      const response = await getMatriculas();
      setMatriculas(response.data || []);
    } catch (error) {
      console.error("Error creando matrícula:", error.response?.data || error);
      const serverErrors = error.response?.data;
      const fieldError =
        serverErrors?.non_field_errors?.[0] ||
        serverErrors?.id_std?.[0] ||
        serverErrors?.id_curso?.[0] ||
        serverErrors?.semestre?.[0] ||
        serverErrors?.detail;
      notify.error(fieldError ? String(fieldError) : "No se pudo registrar la matrícula. Revisa los datos.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEstado = async (matricula, nuevoEstado) => {
    const accion = nuevoEstado === "INACTIVA" ? "dar de baja" : "dar de alta";
    const nombre = `${matricula.estudiante_nombre || ""} ${matricula.estudiante_apellido || ""}`.trim();
    const ok = window.confirm(
      `¿${accion === "dar de baja" ? "Dar de baja" : "Dar de alta"} la matrícula de ${nombre} en "${matricula.nombre_curso}"? El registro se conserva.`
    );
    if (!ok) return;

    try {
      setBusyId(matricula.id_matricula);
      await updateMatricula(matricula.id_matricula, { estado: nuevoEstado });
      notify.success(nuevoEstado === "INACTIVA" ? "Matrícula dada de baja." : "Matrícula dada de alta.");
      const response = await getMatriculas();
      setMatriculas(response.data || []);
    } catch (error) {
      console.error(`Error al ${accion} la matrícula:`, error.response?.data || error);
      notify.error(error.response?.data?.detail || `No se pudo ${accion} la matrícula.`);
    } finally {
      setBusyId(null);
    }
  };

  const filteredMatriculas = useMemo(() => {
    if (!estadoFilter) return matriculas;
    return matriculas.filter((m) => String(m.estado).toUpperCase() === estadoFilter);
  }, [matriculas, estadoFilter]);

  const selectedStudent = students.find((s) => String(s.id_std) === String(formData.id_std));

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Gestión de matrículas</h1>
        <p className="text-sm text-gray-500">Registra a un estudiante en un curso. Usa el buscador para encontrarlo rápido.</p>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Buscar estudiante</label>
            <input
              type="text"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Escribe nombre, apellido, correo o ID..."
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Filtra la lista para seleccionar el estudiante correcto.</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Estudiante *</label>
            <select
              value={formData.id_std}
              onChange={(e) => setFormData({ ...formData, id_std: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecciona un estudiante</option>
              {filteredStudents.map((s) => (
                <option key={s.id_std} value={s.id_std}>
                  {s.first_name} {s.last_name} {s.correo_std ? `- ${s.correo_std}` : ""} (ID: {s.id_std})
                </option>
              ))}
            </select>
            {studentQuery && (
              <p className="mt-1 text-xs text-gray-500">{filteredStudents.length} estudiante(s) encontrado(s).</p>
            )}
            {selectedStudent && (
              <p className="mt-1 text-xs text-green-700">Seleccionado: {selectedStudent.first_name} {selectedStudent.last_name}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Buscar curso</label>
            <input
              type="text"
              value={courseQuery}
              onChange={(e) => setCourseQuery(e.target.value)}
              placeholder="Escribe nombre o código del curso..."
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Curso *</label>
            <select
              value={formData.id_curso}
              onChange={(e) => setFormData({ ...formData, id_curso: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecciona un curso</option>
              {filteredCursos.map((c) => (
                <option key={c.id_curso} value={c.id_curso}>
                  {c.codigo_curso ? `${c.codigo_curso} - ` : ""}{c.nombre_curso}
                </option>
              ))}
            </select>
            {courseQuery && <p className="mt-1 text-xs text-gray-500">{filteredCursos.length} curso(s) encontrado(s).</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Semestre *</label>
            <select
              value={formData.semestre}
              onChange={(e) => setFormData({ ...formData, semestre: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecciona el semestre</option>
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Estado</label>
            <select
              value={formData.estado}
              onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ACTIVA">Activa</option>
              <option value="INACTIVA">Inactiva</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? "Guardando..." : "Registrar matrícula"}
          </button>
          <button
            type="button"
            onClick={() => { setFormData({ id_std: "", id_curso: "", semestre: "", estado: "ACTIVA" }); setStudentQuery(""); setCourseQuery(""); }}
            className="rounded-lg border border-gray-300 px-5 py-2 font-medium text-gray-700 hover:bg-gray-50"
          >
            Limpiar
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <div>
            <h2 className="font-semibold text-gray-800">Matrículas registradas</h2>
            <p className="text-xs text-gray-500">
              {filteredMatriculas.length} de {matriculas.length} registro(s)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="estado-matricula" className="text-sm font-medium text-gray-700">Estado</label>
            <select
              id="estado-matricula"
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas</option>
              <option value="ACTIVA">Activas</option>
              <option value="INACTIVA">Inactivas</option>
            </select>
          </div>
        </div>
        <table className="min-w-full table-auto border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">ID</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Estudiante</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Curso</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Semestre</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-600">Estado</th>
              <th className="px-4 py-2 text-center text-sm font-semibold text-gray-600">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-gray-500">Cargando matrículas...</td></tr>
            ) : filteredMatriculas.length === 0 ? (
              <tr><td colSpan="6" className="px-4 py-6 text-center text-gray-500">No hay matrículas registradas.</td></tr>
            ) : (
              filteredMatriculas.map((m) => {
                const activa = String(m.estado).toUpperCase() === "ACTIVA";
                return (
                  <tr key={m.id_matricula} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-2 text-gray-700">{m.id_matricula}</td>
                    <td className="px-4 py-2 text-gray-700">{m.estudiante_nombre} {m.estudiante_apellido}</td>
                    <td className="px-4 py-2 text-gray-700">{m.nombre_curso}</td>
                    <td className="px-4 py-2 text-gray-700">{m.semestre}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${activa ? "border-green-200 bg-green-100 text-green-700" : "border-red-200 bg-red-100 text-red-700"}`}>
                        {activa ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleEstado(m, activa ? "INACTIVA" : "ACTIVA")}
                        disabled={busyId === m.id_matricula}
                        className={`rounded-lg px-3 py-1 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${activa ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}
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
  );
}
