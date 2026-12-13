"use client";

import Link from "next/link";
import { RiCalendarScheduleLine } from "react-icons/ri";

export default function ScheduleTable() {
  return (
    <div className="p-6">
      <div className="max-w-3xl bg-white rounded-xl shadow p-10 text-center mx-auto mt-10">
        <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
          <RiCalendarScheduleLine size={28} />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Mi horario</h1>
        <p className="text-gray-600 mb-2">Esta sección estará disponible próximamente.</p>
        <p className="text-sm text-gray-500 mb-6">
          Por ahora puedes consultar tus cursos inscritos, docentes y calificaciones desde la sección de cursos.
        </p>
        <Link href="/student/cursos" className="inline-flex px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
          Ir a mis cursos
        </Link>
      </div>
    </div>
  );
}
