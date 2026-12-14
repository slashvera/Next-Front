"use client";

import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n";

export default function StudentHeader() {
  const { data: session } = useSession();
  const { t } = useI18n();

  const name = session?.user?.username || t("roles.student");

  return (
    <header className="bg-white flex justify-between items-center p-4 shadow-sm border-b border-gray-100 h-20">
      <span className="text-sm font-semibold text-slate-500 sm:text-base">
        {t("nav.studentPanel")}
      </span>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-600">{t("auth.welcome")}, {name}</span>
        <div className="bg-green-600 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold">
          <FaRegUserCircle className="text-white text-xl" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
