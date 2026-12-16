"use client";

import { LayoutDashboard } from "lucide-react";
import { MdOutlineAppRegistration, MdOutlineClass } from "react-icons/md";
import { PiChalkboardTeacher, PiStudentBold, PiUserBold } from "react-icons/pi";
import { TbReportSearch } from "react-icons/tb";
import AppSidebar from "@/components/ui/AppSidebar";
import { useI18n } from "@/i18n";

const MENU = [
  { icon: LayoutDashboard, labelKey: "nav.dashboard", path: "/administrador/dashboard" },
  { icon: PiUserBold, labelKey: "nav.users", path: "/administrador/users" },
  { icon: PiStudentBold, labelKey: "nav.students", path: "/administrador/students" },
  { icon: PiChalkboardTeacher, labelKey: "nav.tutors", path: "/administrador/tutors" },
  { icon: MdOutlineClass, labelKey: "nav.courses", path: "/administrador/courses" },
  { icon: MdOutlineAppRegistration, labelKey: "nav.enrollment", path: "/administrador/enrollment" },
  { icon: TbReportSearch, labelKey: "nav.reports", path: "/administrador/reports" },
];

export default function AdminSidebar({ mobileOpen = false, onCloseMobile }) {
  const { t } = useI18n();

  return (
    <AppSidebar
      items={MENU}
      homePath="/administrador/dashboard"
      preferencesHref="/administrador/settings"
      label={t("nav.dashboard")}
      collapseStorageKey="nym_admin_nav_collapsed"
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
