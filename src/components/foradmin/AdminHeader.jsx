"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown, LogOut, Menu, Settings2 } from "lucide-react";
import { useI18n } from "@/i18n";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function AdminHeader({ onOpenMenu }) {
  const { t } = useI18n();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const username = session?.user?.username || "—";
  const roleKey =
    session?.user?.is_superuser
      ? "superuser"
      : session?.user?.role === "students"
        ? "student"
        : session?.user?.role === "tutors"
          ? "tutor"
          : "admin";
  const roleLabel = t(`roles.${roleKey}`);
  const initials = username.slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handlePointer = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  return (
    <header className="print-hidden sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label={t("common.openMenu")}
          className="rounded-lg p-2 text-[var(--fg-muted)] transition-colors duration-200 hover:bg-[var(--surface-muted)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <span className="truncate text-sm font-semibold text-[var(--fg-subtle)] sm:text-base">
          {t("nav.adminPanel")}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle compact />
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] py-1 pl-1 pr-2 text-left transition-colors duration-200 hover:bg-[var(--surface-muted)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] sm:pr-3"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white"
            >
              {initials}
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-40 truncate text-xs font-semibold text-[var(--fg)]">
                {username}
              </span>
              <span className="block text-[11px] text-[var(--fg-subtle)]">{roleLabel}</span>
            </span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={`hidden text-[var(--fg-subtle)] transition-transform duration-200 sm:block ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              aria-label={t("nav.account")}
              className="menu-pop absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] py-1 shadow-xl"
            >
              <div className="border-b border-[var(--line)] px-3 py-2">
                <p className="truncate text-sm font-semibold text-[var(--fg)]">{username}</p>
                <p className="text-xs text-[var(--fg-subtle)]">{roleLabel}</p>
              </div>
              <Link
                href="/administrador/settings"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--fg-muted)] transition-colors duration-150 hover:bg-[var(--surface-muted)] focus:outline-none focus-visible:bg-[var(--surface-muted)]"
              >
                <Settings2 size={16} aria-hidden="true" />
                {t("nav.preferences")}
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-rose-600 transition-colors duration-150 hover:bg-rose-500/10 focus:outline-none focus-visible:bg-rose-500/10"
              >
                <LogOut size={16} aria-hidden="true" />
                {t("common.logout")}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
