"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoNym from "@/components/ui/LogoNym";
import { signOut } from "next-auth/react";
import { useI18n } from "@/i18n";

import { MdMenuOpen, MdOutlineLogout, MdOutlineHome } from "react-icons/md";
import { SlidersHorizontal } from "lucide-react";
import { RiStickyNoteAddLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa";
import { HiOutlineBookOpen, HiOutlineUserGroup } from "react-icons/hi";

const menuItems = [
  { icon: <MdOutlineHome size={22} />, labelKey: "nav.dashboard", path: "/tutor/dashboard" },
  { icon: <HiOutlineBookOpen size={22} />, labelKey: "nav.myCourses", path: "/tutor/cursos" },
  { icon: <HiOutlineUserGroup size={22} />, labelKey: "nav.students", path: "/tutor/estudiantes" },
  { icon: <RiStickyNoteAddLine size={22} />, labelKey: "nav.grades", path: "/tutor/notas" },
  { icon: <FaRegUser size={22} />, labelKey: "nav.myData", path: "/tutor/datas" },
];

export default function TutorSidebar() {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();
  const { t } = useI18n();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  return (
    <nav
      className={`shadow-md h-screen p-2 flex flex-col duration-500 bg-role text-white ${
        open ? "w-60" : "w-16"
      }`}
    >
      <div className="px-3 py-2 h-20 flex justify-between items-center">
        <span className={`${open ? "flex h-10 w-10" : "h-0 w-0"} shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface p-0.5 text-fg duration-500`} aria-hidden={!open}>
          <LogoNym className="h-full w-full" />
        </span>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? t("common.closeMenu") : t("common.openMenu")}
          aria-expanded={open}
          aria-controls="tutor-sidebar-menu"
          className="cursor-pointer"
        >
          <MdMenuOpen size={34} className={`duration-500 ${!open && "rotate-180"}`} />
        </button>
      </div>

      <ul id="tutor-sidebar-menu" className="flex-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          const label = t(item.labelKey);
          return (
            <li key={item.path} className="my-2">
              <Link
                href={item.path}
                aria-current={isActive ? "page" : undefined}
                className={`px-3 py-2 rounded-md duration-300 flex gap-2 items-center relative group ${
                  isActive ? "bg-role-strong border-l-4 border-white shadow-lg" : "hover:bg-white/10"
                }`}
              >
                <div>{item.icon}</div>
                <p className={`${!open && "w-0 translate-x-24"} duration-500 overflow-hidden whitespace-nowrap text-sm font-medium`}>
                  {label}
                </p>
                {!open && (
                  <p className="absolute left-32 shadow-md rounded-md w-0 p-0 text-sm font-medium text-fg bg-surface duration-100 overflow-hidden group-hover:w-fit group-hover:p-2 group-hover:left-16 z-50">
                    {label}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 border-t border-white/25 px-2 pb-3 pt-3">
        <Link
          href="/tutor/preferences"
          aria-current={pathname === "/tutor/preferences" ? "page" : undefined}
          aria-label={!open ? t("nav.preferences") : undefined}
          title={!open ? t("nav.preferences") : undefined}
          className={`px-3 py-2 rounded-md duration-300 flex gap-2 items-center relative group ${
            pathname === "/tutor/preferences"
              ? "bg-role-strong border-l-4 border-white shadow-lg"
              : "hover:bg-white/10"
          }`}
        >
          <SlidersHorizontal size={22} aria-hidden="true" className="shrink-0" />
          <span className={`${!open && "w-0 translate-x-24"} duration-500 overflow-hidden whitespace-nowrap text-sm font-medium`}>
            {t("nav.preferences")}
          </span>
          {!open && (
            <span className="absolute left-32 shadow-md rounded-md w-0 p-0 text-sm font-medium text-fg bg-surface duration-100 overflow-hidden group-hover:w-fit group-hover:p-2 group-hover:left-16 z-50">
              {t("nav.preferences")}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 px-2 py-2 hover:bg-rose-600 rounded-md flex items-center gap-2 cursor-pointer duration-300 w-full text-left"
        >
          <MdOutlineLogout size={22} />
          <span className={`${!open && "w-0 opacity-0"} duration-500 overflow-hidden whitespace-nowrap text-sm font-medium`}>
            {t("common.logout")}
          </span>
        </button>
      </div>
    </nav>
  );
}
