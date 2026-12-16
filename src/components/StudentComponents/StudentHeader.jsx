"use client";

import AppHeader from "@/components/ui/AppHeader";
import { useI18n } from "@/i18n";

export default function StudentHeader({ onOpenMenu }) {
  const { t } = useI18n();

  return (
    <AppHeader
      title={t("nav.studentPanel")}
      onOpenMenu={onOpenMenu}
      preferencesHref="/student/preferences"
    />
  );
}
