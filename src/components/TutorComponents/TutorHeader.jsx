"use client";

import { usePathname } from "next/navigation";
import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n";

const titleKeys = {
  "/tutor/dashboard": "nav.dashboard",
  "/tutor/cursos": "nav.myCourses",
  "/tutor/estudiantes": "nav.students",
  "/tutor/notas": "nav.grades",
  "/tutor/datas": "nav.myData",
};

export default function TutorHeader() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { t } = useI18n();
  const name = session?.user?.username || t("roles.tutor");
  const titleKey = titleKeys[pathname] || "tutor.dashboard.title";

  return (
    <header className="bg-white flex justify-between items-center p-4 shadow-sm border-b border-gray-100 h-20">
      <h1 className="text-2xl font-bold">{t(titleKey)}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">
          {t("auth.welcome")}, {name}
        </span>
        <FaRegUserCircle className="text-2xl text-gray-500" />
      </div>
    </header>
  );
}
