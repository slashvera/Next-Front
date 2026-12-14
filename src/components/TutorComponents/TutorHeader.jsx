"use client";

import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n";

export default function TutorHeader() {
  const { data: session } = useSession();
  const { t } = useI18n();
  const name = session?.user?.username || t("roles.tutor");

  return (
    <header className="bg-white flex justify-between items-center p-4 shadow-sm border-b border-gray-100 h-20">
      <span className="text-sm font-semibold text-slate-500 sm:text-base">
        {t("nav.tutorPanel")}
      </span>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">
          {t("auth.welcome")}, {name}
        </span>
        <FaRegUserCircle className="text-2xl text-gray-500" aria-hidden="true" />
      </div>
    </header>
  );
}
