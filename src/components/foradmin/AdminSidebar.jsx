"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import logo from "@/assets/logo-side.svg";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  PiChalkboardTeacher,
  PiStudentBold,
  PiUserBold,
} from "react-icons/pi";
import { MdOutlineClass, MdOutlineAppRegistration } from "react-icons/md";
import { TbReportSearch } from "react-icons/tb";
import { useI18n } from "@/i18n";

const MENU = [
  { icon: LayoutDashboard, key: "nav.dashboard", path: "/administrador/dashboard" },
  { icon: PiUserBold, key: "nav.users", path: "/administrador/users" },
  { icon: PiStudentBold, key: "nav.students", path: "/administrador/students" },
  { icon: PiChalkboardTeacher, key: "nav.tutors", path: "/administrador/tutors" },
  { icon: MdOutlineClass, key: "nav.courses", path: "/administrador/courses" },
  { icon: MdOutlineAppRegistration, key: "nav.enrollment", path: "/administrador/enrollment" },
  { icon: TbReportSearch, key: "nav.reports", path: "/administrador/reports" },
];

const STORAGE_KEY = "nym_admin_nav_collapsed";

function isActivePath(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function NavContent({ collapsed, onNavigate, onCollapse, onCloseMobile, mobile }) {
  const pathname = usePathname();
  const { t } = useI18n();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  const showText = mobile || !collapsed;

  return (
    <>
      <div className="flex h-16 items-center justify-between gap-2 px-3">
        <Link
          href="/administrador/dashboard"
          className="flex min-w-0 items-center gap-2 rounded-md focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
          onClick={onNavigate}
        >
          <Image
            src={logo}
            alt="NYM"
            className="h-9 w-9 rounded-md bg-white object-contain p-0.5"
          />
          <span
            className={`truncate text-sm font-semibold tracking-wide text-white ${
              showText ? "" : "hidden"
            }`}
          >
            NYM
          </span>
        </Link>

        {mobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t("common.closeMenu")}
            className="rounded-md p-2 text-white/90 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
          >
            <X size={20} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCollapse}
            aria-label={collapsed ? t("common.openMenu") : t("common.closeMenu")}
            aria-expanded={!collapsed}
            className="hidden rounded-md p-2 text-white/90 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 lg:inline-flex"
          >
            {collapsed ? (
              <ChevronRight size={18} aria-hidden="true" />
            ) : (
              <ChevronLeft size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <nav aria-label={t("nav.dashboard")} className="mt-2 flex-1 overflow-y-auto px-2">
        <ul className="space-y-1">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.path);
            const label = t(item.key);

            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={!showText ? label : undefined}
                  title={!showText ? label : undefined}
                  className={`group flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
                    active
                      ? "bg-blue-900 text-white shadow-inner"
                      : "text-blue-50 hover:bg-blue-700"
                  }`}
                >
                  <span className="shrink-0">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <span className={`truncate ${showText ? "" : "sr-only"}`}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-2 border-t border-blue-500/60 px-2 pb-3 pt-3">
        <Link
          href="/administrador/settings"
          onClick={onNavigate}
          aria-current={isActivePath(pathname, "/administrador/settings") ? "page" : undefined}
          aria-label={!showText ? t("nav.preferences") : undefined}
          title={!showText ? t("nav.preferences") : undefined}
          className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
            isActivePath(pathname, "/administrador/settings")
              ? "bg-blue-900 text-white"
              : "text-blue-50 hover:bg-blue-700"
          }`}
        >
          <SlidersHorizontal size={20} aria-hidden="true" />
          <span className={`truncate ${showText ? "" : "sr-only"}`}>
            {t("nav.preferences")}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          aria-label={!showText ? t("common.logout") : undefined}
          title={!showText ? t("common.logout") : undefined}
          className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-blue-50 transition hover:bg-rose-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
        >
          <LogOut size={20} aria-hidden="true" />
          <span className={`truncate ${showText ? "" : "sr-only"}`}>{t("common.logout")}</span>
        </button>
      </div>
    </>
  );
}

export default function AdminSidebar({ mobileOpen = false, onCloseMobile }) {
  const [collapsed, setCollapsed] = useState(false);
  const closeRef = useRef(null);
  const { t } = useI18n();

  useEffect(() => {
    try {
      // Sincronización tras montar: evita desajustes de hidratación con el HTML del servidor.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      // Sin almacenamiento: menú expandido.
    }
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    closeRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === "Escape") onCloseMobile?.();
    };
    document.addEventListener("keydown", handleKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previous;
    };
  }, [mobileOpen, onCloseMobile]);

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignorar.
      }
      return next;
    });
  };

  return (
    <>
      <aside
        className={`print-hidden hidden shrink-0 flex-col bg-blue-700 text-white transition-[width] duration-200 lg:flex ${
          collapsed ? "w-[4.5rem]" : "w-64"
        }`}
      >
        <NavContent
          collapsed={collapsed}
          onCollapse={toggleCollapsed}
          onNavigate={() => {}}
        />
      </aside>

      {mobileOpen ? (
        <div className="print-hidden fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t("common.closeMenu")}
            onClick={onCloseMobile}
            className="absolute inset-0 h-full w-full bg-slate-900/50"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.dashboard")}
            className="relative flex h-full w-72 max-w-[85vw] flex-col bg-blue-700 text-white shadow-2xl"
          >
            <span ref={closeRef} tabIndex={-1} className="sr-only">
              {t("common.closeMenu")}
            </span>
            <NavContent
              mobile
              collapsed={false}
              onNavigate={onCloseMobile}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
