"use client";

import { MdOutlineHome } from "react-icons/md";
import { RiStickyNoteAddLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa";
import { HiOutlineBookOpen, HiOutlineUserGroup } from "react-icons/hi";
import AppSidebar from "@/components/ui/AppSidebar";
import { useI18n } from "@/i18n";

const MENU = [
  { icon: MdOutlineHome, labelKey: "nav.dashboard", path: "/tutor/dashboard" },
  { icon: HiOutlineBookOpen, labelKey: "nav.myCourses", path: "/tutor/cursos" },
  { icon: HiOutlineUserGroup, labelKey: "nav.students", path: "/tutor/estudiantes" },
  { icon: RiStickyNoteAddLine, labelKey: "nav.grades", path: "/tutor/notas" },
  { icon: FaRegUser, labelKey: "nav.myData", path: "/tutor/datas" },
];

export default function TutorSidebar({ mobileOpen = false, onCloseMobile }) {
  const { t } = useI18n();

  return (
    <AppSidebar
      items={MENU}
      homePath="/tutor/dashboard"
      preferencesHref="/tutor/preferences"
      label={t("common.platform")}
      collapseStorageKey="nym_tutor_nav_collapsed"
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
