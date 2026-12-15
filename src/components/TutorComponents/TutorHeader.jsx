"use client";

import { FaRegUserCircle } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function TutorHeader() {
  const { data: session } = useSession();
  const { t } = useI18n();
  const name = session?.user?.username || t("roles.tutor");

  return (
    <header className="flex h-20 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
      <span className="text-sm font-semibold text-[var(--fg-subtle)] sm:text-base">
        {t("nav.tutorPanel")}
      </span>
      <div className="flex items-center gap-3">
        <ThemeToggle compact />
        <span className="hidden text-sm text-[var(--fg-muted)] sm:inline">
          {t("auth.welcome")}, {name}
        </span>
        <FaRegUserCircle className="text-2xl text-[var(--fg-muted)]" aria-hidden="true" />
      </div>
    </header>
  );
}
