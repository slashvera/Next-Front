"use client";

import { useEffect, useState } from "react";
import { PiUserLight, PiStudentLight } from "react-icons/pi";
import { MdOutlineClass, MdOutlineAppRegistration } from "react-icons/md";
import { getCursos } from "@/api/cursos";
import { getStudents } from "@/api/students";
import { getTutors } from "@/api/tutors";
import { getUsers } from "@/api/users";
import { getMatriculas } from "@/api/matriculas";

function StatCard({ icon, title, value, caption }) {
  return (
    <div className="w-full max-w-xs bg-blue-600 text-white rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="p-2 rounded-full bg-blue-800">{icon}</span>
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <p className="text-4xl font-bold">{value}</p>
      <p className="text-sm opacity-80">{caption}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [cursos, setCursos] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [profesores, setProfesores] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [matriculas, setMatriculas] = useState([]);

  useEffect(() => {
    getCursos()
      .then(res => setCursos(res.data || []))
      .catch(err => console.error("Error cargando cursos:", err));

    getStudents()
      .then(res => setAlumnos(res.data || []))
      .catch(err => console.error("Error cargando alumnos:", err));

    getTutors()
      .then(res => setProfesores(res.data || []))
      .catch(err => console.error("Error cargando profesores:", err));

    getUsers()
      .then(res => setUsuarios(res.data || []))
      .catch(err => console.error("Error cargando usuarios:", err));

    getMatriculas()
      .then(res => setMatriculas(res.data || []))
      .catch(err => console.error("Error cargando matrículas:", err));
  }, []);

  const matriculasActivas = matriculas.filter(
    (m) => String(m.estado).toUpperCase() === "ACTIVA"
  ).length;
  const tutoresActivos = profesores.filter((t) => t.is_active).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 p-4 gap-4">
      <StatCard
        icon={<PiUserLight size={22} />}
        title="Usuarios"
        value={usuarios.length}
        caption={`${usuarios.filter((u) => u.is_active).length} activos`}
      />

      <StatCard
        icon={<MdOutlineClass size={22} />}
        title="Cursos"
        value={cursos.length}
        caption="Activos actualmente"
      />

      <StatCard
        icon={<MdOutlineAppRegistration size={22} />}
        title="Matrículas"
        value={matriculasActivas}
        caption={`${matriculas.length} en total (activas e inactivas)`}
      />

      <StatCard
        icon={<PiStudentLight size={22} />}
        title="Estudiantes"
        value={alumnos.length}
        caption="Inscritos actualmente"
      />

      <StatCard
        icon={<PiUserLight size={22} />}
        title="Tutores activos"
        value={tutoresActivos}
        caption={`${profesores.length} registrados`}
      />
    </div>
  );
}
