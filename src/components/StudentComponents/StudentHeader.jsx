"use client";

import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n";

const TITLES = [
  { path: "/student/dashboard", key: "nav.dashboard" },
  { path: "/student/cursos", key: "nav.myCourses" },
  { path: "/student/notas", key: "nav.myGrades" },
  { path: "/student/schedule", key: "nav.schedule" },
  { path: "/student/datas", key: "nav.myData" },
];

export default function StudentHeader() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { t } = useI18n();

  const current = TITLES.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  );
  const title = t(current?.key || "nav.dashboard");
  const name = session?.user?.username || t("roles.student");

  return (
    <header className="bg-white flex justify-between items-center p-4 shadow-sm border-b border-gray-100 h-20">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-600">{t("auth.welcome")}, {name}</span>
        <div className="bg-green-600 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold">
          <FaRegUserCircle className="text-white text-xl" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
