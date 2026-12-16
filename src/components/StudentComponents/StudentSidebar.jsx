"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoNym from "@/components/ui/LogoNym";
import { signOut } from "next-auth/react";
import { useI18n } from "@/i18n";

import { MdMenuOpen, MdOutlineLogout, MdOutlineHome } from 'react-icons/md';
import { SlidersHorizontal } from "lucide-react";
import { LuBookOpenCheck } from "react-icons/lu";
import { RiCalendarScheduleLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa";
import { TbReportAnalytics } from "react-icons/tb";

const menuItems = [
  { icons: <MdOutlineHome size={22} />, labelKey: "nav.dashboard", path: "/student/dashboard" },
  { icons: <LuBookOpenCheck size={22} />, labelKey: "nav.myCourses", path: "/student/cursos" },
  { icons: <TbReportAnalytics size={22} />, labelKey: "nav.myGrades", path: "/student/notas" },
  { icons: <RiCalendarScheduleLine size={22} />, labelKey: "nav.schedule", path: "/student/schedule", hintKey: "status.pendiente" },
  { icons: <FaRegUser size={22} />, labelKey: "nav.myData", path: "/student/datas" },
];

export default function StudentSidebar() {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();
  const { t } = useI18n();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  return (
    <nav
      aria-label={t("common.platform")}
      className={`shadow-md h-screen p-2 flex flex-col duration-500 bg-role text-white ${open ? "w-60" : "w-16"}`}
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
          className="cursor-pointer rounded-md focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
        >
          <MdMenuOpen size={34} aria-hidden="true" className={`duration-500 ${!open && "rotate-180"}`} />
        </button>
      </div>

      <ul className="flex-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          const label = t(item.labelKey);
          const hint = item.hintKey ? t(item.hintKey) : null;
          return (
            <li key={item.path} className="my-2">
              <Link
                href={item.path}
                aria-current={isActive ? "page" : undefined}
                className={`px-3 py-2 rounded-md duration-300 flex gap-2 items-center relative group ${
                  isActive ? "bg-role-strong border-l-4 border-white shadow-lg" : "hover:bg-role-strong"
                }`}
              >
                <div>{item.icons}</div>
                <div className={`${!open && "w-0 translate-x-24"} duration-500 overflow-hidden whitespace-nowrap`}>
                  <p className="text-sm font-medium">{label}</p>
                  {hint && open && <p className="text-[10px] font-normal text-white/80 leading-none">{hint}</p>}
                </div>
                {!open && (
                  <p className="absolute left-32 shadow-md rounded-md w-0 p-0 text-sm font-medium text-fg bg-surface duration-100 overflow-hidden group-hover:w-fit group-hover:p-2 group-hover:left-16 z-50">
                    {label}{hint ? ` (${hint})` : ""}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 border-t border-white/25 px-2 pb-3 pt-3">
        <Link
          href="/student/preferences"
          aria-current={pathname === "/student/preferences" ? "page" : undefined}
          aria-label={!open ? t("nav.preferences") : undefined}
          title={!open ? t("nav.preferences") : undefined}
          className={`px-3 py-2 rounded-md duration-300 flex gap-2 items-center relative group ${
            pathname === "/student/preferences"
              ? "bg-role-strong border-l-4 border-white shadow-lg"
              : "hover:bg-role-strong"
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
          className="mt-1 px-2 py-2 hover:bg-rose-600 rounded-md flex items-center gap-2 cursor-pointer w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
        >
          <MdOutlineLogout size={22} aria-hidden="true" />
          <span className={`${!open && "w-0 opacity-0"} duration-500 overflow-hidden whitespace-nowrap text-sm font-medium`}>
            {t("common.logout")}
          </span>
        </button>
      </div>
    </nav>
  );
}
