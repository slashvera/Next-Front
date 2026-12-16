"use client";

import Link from "next/link";
import { FaRegUserCircle } from "react-icons/fa";
import { MdOutlineSettings } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useI18n } from "@/i18n";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function StudentHeader() {
  const { data: session } = useSession();
  const { t } = useI18n();

  const name = session?.user?.username || t("roles.student");

  return (
    <header className="flex h-20 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
      <span className="text-sm font-semibold text-[var(--fg-subtle)] sm:text-base">
        {t("nav.studentPanel")}
      </span>
      <div className="flex items-center gap-3">
        <ThemeToggle compact />
        <Link
          href="/student/preferences"
          aria-label={t("nav.preferences")}
          title={t("nav.preferences")}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--fg-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--fg)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)]"
        >
          <MdOutlineSettings size={18} aria-hidden="true" />
        </Link>
        <span className="hidden text-sm text-[var(--fg-muted)] sm:inline">
          {t("auth.welcome")}, {name}
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white font-bold">
          <FaRegUserCircle className="text-xl text-white" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
