"use client";

import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";

export default function StudentHeader() {
  const { data: session } = useSession();
  const name = session?.user?.username || "Estudiante";

  return (
    <header className="bg-white flex justify-between items-center p-4 shadow-sm border-b border-gray-100 h-20">
      <h1 className="text-2xl font-bold">Panel del Estudiante</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">Hola, {name}</span>
        <div className="bg-green-600 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold">
          <FaRegUserCircle className="text-white text-xl" />
        </div>
      </div>
    </header>
  );
}
