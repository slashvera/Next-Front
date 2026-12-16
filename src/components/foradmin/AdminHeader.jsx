"use client";

import AppHeader from "@/components/ui/AppHeader";
import { useI18n } from "@/i18n";

export default function AdminHeader({ onOpenMenu }) {
  const { t } = useI18n();

  return (
    <AppHeader
      title={t("nav.adminPanel")}
      onOpenMenu={onOpenMenu}
      preferencesHref="/administrador/settings"
      avatarClassName="bg-blue-600"
    />
  );
}
