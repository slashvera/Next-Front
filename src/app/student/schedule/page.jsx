"use client";

import Link from "next/link";
import { RiCalendarScheduleLine } from "react-icons/ri";
import { useI18n } from "@/i18n";

export default function ScheduleTable() {
  const { t } = useI18n();

  return (
    <div className="p-6">
      <div className="max-w-3xl bg-white rounded-xl shadow p-10 text-center mx-auto mt-10">
        <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
          <RiCalendarScheduleLine size={28} aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{t("student.schedule.title")}</h1>
        <p className="text-gray-600 mb-2">{t("student.schedule.message")}</p>
        <p className="text-sm text-slate-600 mb-6">{t("student.schedule.detail")}</p>
        <Link href="/student/cursos" className="inline-flex px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
          {t("student.schedule.go")}
        </Link>
      </div>
    </div>
  );
}
