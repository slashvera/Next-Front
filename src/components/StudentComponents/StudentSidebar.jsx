"use client";

import { MdOutlineHome } from "react-icons/md";
import { LuBookOpenCheck } from "react-icons/lu";
import { RiCalendarScheduleLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa";
import { TbReportAnalytics } from "react-icons/tb";
import AppSidebar from "@/components/ui/AppSidebar";
import { useI18n } from "@/i18n";

const MENU = [
  { icon: MdOutlineHome, labelKey: "nav.dashboard", path: "/student/dashboard" },
  { icon: LuBookOpenCheck, labelKey: "nav.myCourses", path: "/student/cursos" },
  { icon: TbReportAnalytics, labelKey: "nav.myGrades", path: "/student/notas" },
  { icon: RiCalendarScheduleLine, labelKey: "nav.schedule", path: "/student/schedule" },
  { icon: FaRegUser, labelKey: "nav.myData", path: "/student/datas" },
];

export default function StudentSidebar({ mobileOpen = false, onCloseMobile }) {
  const { t } = useI18n();

  return (
    <AppSidebar
      items={MENU}
      homePath="/student/dashboard"
      preferencesHref="/student/preferences"
      label={t("common.platform")}
      collapseStorageKey="nym_student_nav_collapsed"
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
