"use client";

import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";

export default function TutorHeader() {
  const { data: session } = useSession();
  const name = session?.user?.username || "Tutor";

  return (
    <header className="bg-white flex justify-between items-center p-4 shadow-sm border-b border-gray-100 h-20">
      <h1 className="text-2xl font-bold">Panel del Tutor</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">Hola, {name}</span>
        <FaRegUserCircle className="text-2xl text-gray-500" />
      </div>
    </header>
  );
}
