"use client";

import { Menu } from "lucide-react";
import { useI18n } from "@/i18n";
import ThemeToggle from "@/components/ui/ThemeToggle";
import AccountMenu from "@/components/ui/AccountMenu";

export default function AppHeader({ title, onOpenMenu, preferencesHref, avatarClassName }) {
  const { t } = useI18n();

  return (
    <header className="print-hidden sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        {onOpenMenu ? (
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t("common.openMenu")}
            className="rounded-lg p-2 text-[var(--fg-muted)] transition-colors duration-200 hover:bg-[var(--surface-muted)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        ) : null}
        <span className="truncate text-sm font-semibold text-[var(--fg-subtle)] sm:text-base">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle compact />
        <AccountMenu preferencesHref={preferencesHref} avatarClassName={avatarClassName} />
      </div>
    </header>
  );
}
