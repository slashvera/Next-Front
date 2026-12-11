"use client";
import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import logo from '@/assets/logo-side.svg';
import { signOut } from "next-auth/react";

import { MdMenuOpen, MdOutlineLogout, MdOutlineHome } from 'react-icons/md';
import { LuBookOpenCheck } from "react-icons/lu";
import { RiCalendarScheduleLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa";
import { TbReportAnalytics } from "react-icons/tb";

const menuItems = [
  { icons: <MdOutlineHome size={22} />, label: "Inicio", path: "/student/dashboard" },
  { icons: <LuBookOpenCheck size={22} />, label: "Mis cursos", path: "/student/cursos" },
  { icons: <TbReportAnalytics size={22} />, label: "Mis notas", path: "/student/notas" },
  { icons: <RiCalendarScheduleLine size={22} />, label: "Mi horario", path: "/student/schedule", hint: "Pr?ximamente" },
  { icons: <FaRegUser size={22} />, label: "Mis datos", path: "/student/datas" },
];

export default function StudentSidebar() {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  return (
    <nav className={`shadow-md h-screen p-2 flex flex-col duration-500 bg-green-600 text-white ${open ? "w-60" : "w-16"}`}>
      <div className="px-3 py-2 h-20 flex justify-between items-center">
        <Image src={logo} alt="Logo" className={`${open ? "w-10" : "w-0"} bg-white rounded-md duration-500`} />
        <div onClick={() => setOpen(!open)} className="cursor-pointer">
          <MdMenuOpen size={34} className={`duration-500 ${!open && "rotate-180"}`} />
        </div>
      </div>

      <ul className="flex-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <li key={item.path} className="my-2">
              <Link
                href={item.path}
                className={`px-3 py-2 rounded-md duration-300 flex gap-2 items-center relative group ${
                  isActive ? "bg-green-900 border-l-4 border-white shadow-lg" : "hover:bg-green-700"
                }`}
              >
                <div>{item.icons}</div>
                <div className={`${!open && "w-0 translate-x-24"} duration-500 overflow-hidden whitespace-nowrap`}>
                  <p>{item.label}</p>
                  {item.hint && open && <p className="text-[10px] text-green-100 leading-none">{item.hint}</p>}
                </div>
                {!open && (
                  <p className="absolute left-32 shadow-md rounded-md w-0 p-0 text-black bg-white duration-100 overflow-hidden group-hover:w-fit group-hover:p-2 group-hover:left-16 z-50">
                    {item.label}{item.hint ? ` (${item.hint})` : ""}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <div onClick={handleLogout} className="px-2 py-2 mb-4 hover:bg-red-500 rounded-md flex items-center gap-2 cursor-pointer">
        <MdOutlineLogout size={22} />
        <p className={`${!open && "w-0 opacity-0"} duration-500 overflow-hidden font-bold text-xs`}>Salir</p>
      </div>
    </nav>
  );
}
