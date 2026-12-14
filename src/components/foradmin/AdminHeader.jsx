"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown, LogOut, Menu, Settings2 } from "lucide-react";
import { useI18n } from "@/i18n";

const TITLES = [
  { path: "/administrador/dashboard", key: "nav.dashboard" },
  { path: "/administrador/users", key: "nav.users" },
  { path: "/administrador/students", key: "nav.students" },
  { path: "/administrador/tutors", key: "nav.tutors" },
  { path: "/administrador/courses", key: "nav.courses" },
  { path: "/administrador/enrollment", key: "nav.enrollment" },
  { path: "/administrador/reports", key: "nav.reports" },
  { path: "/administrador/settings", key: "nav.preferences" },
];

export default function AdminHeader({ onOpenMenu }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const current = TITLES.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  );
  const title = t(current?.key || "nav.dashboard");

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
    <header className="print-hidden flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label={t("common.openMenu")}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 text-left transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 sm:pr-3"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white"
            >
              {initials}
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-40 truncate text-xs font-semibold text-slate-800">
                {username}
              </span>
              <span className="block text-[11px] text-slate-500">{roleLabel}</span>
            </span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={`hidden text-slate-500 transition sm:block ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              aria-label={t("nav.account")}
              className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
            >
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-sm font-semibold text-slate-800">{username}</p>
                <p className="text-xs text-slate-500">{roleLabel}</p>
              </div>
              <Link
                href="/administrador/settings"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:bg-slate-50"
              >
                <Settings2 size={16} aria-hidden="true" />
                {t("nav.preferences")}
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-rose-700 transition hover:bg-rose-50 focus:outline-none focus-visible:bg-rose-50"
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
