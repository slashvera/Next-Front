"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import logo from "@/assets/logo-side.svg";
import { LayoutDashboard, LogOut, SlidersHorizontal, X } from "lucide-react";
import {
  MdMenuOpen,
  MdOutlineClass,
  MdOutlineAppRegistration,
} from "react-icons/md";
import {
  PiChalkboardTeacher,
  PiStudentBold,
  PiUserBold,
} from "react-icons/pi";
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

function itemClasses(active, showText) {
  return `group flex min-h-10 items-center gap-3 rounded-lg border-l-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
    showText ? "px-3" : "justify-center px-1"
  } ${
    active
      ? "border-white bg-blue-800 text-white shadow-lg"
      : "border-transparent text-blue-50 hover:bg-blue-600 hover:text-white"
  }`;
}

function NavContent({ collapsed, onNavigate, onCollapse, onCloseMobile, mobile }) {
  const pathname = usePathname();
  const { t } = useI18n();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  const showText = mobile || !collapsed;
  const labelClasses = showText
    ? "max-w-40 opacity-100"
    : "max-w-0 opacity-0";

  return (
    <>
      <div
        className={`flex h-16 items-center gap-2 ${
          !mobile && collapsed ? "justify-center px-1" : "justify-between px-3"
        }`}
      >
        <Link
          href="/administrador/dashboard"
          className={`min-w-0 items-center gap-2 rounded-md focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
            !mobile && collapsed ? "hidden" : "flex"
          }`}
          onClick={onNavigate}
        >
          <Image
            src={logo}
            alt="NYM"
            className="h-9 w-9 shrink-0 rounded-md bg-surface object-contain p-0.5"
          />
          <span
            className={`overflow-hidden whitespace-nowrap text-sm font-semibold tracking-wide text-white transition-all duration-300 ease-out ${labelClasses}`}
          >
            NYM
          </span>
        </Link>

        {mobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t("common.closeMenu")}
            className="rounded-md p-2 text-white/90 transition-colors duration-200 hover:bg-blue-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
          >
            <X size={20} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCollapse}
            aria-label={collapsed ? t("common.openMenu") : t("common.closeMenu")}
            aria-expanded={!collapsed}
            className="hidden rounded-md p-2 text-white/90 transition-colors duration-200 hover:bg-blue-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 lg:inline-flex"
          >
            <MdMenuOpen
              size={22}
              aria-hidden="true"
              className={`transition-transform duration-300 ease-out ${
                collapsed ? "rotate-180" : ""
              }`}
            />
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
                  className={itemClasses(active, showText)}
                >
                  <span className="shrink-0">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <span
                    className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${labelClasses}`}
                  >
                    {label}
                  </span>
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
          className={itemClasses(
            isActivePath(pathname, "/administrador/settings"),
            showText
          )}
        >
          <SlidersHorizontal size={20} aria-hidden="true" className="shrink-0" />
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${labelClasses}`}
          >
            {t("nav.preferences")}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          aria-label={!showText ? t("common.logout") : undefined}
          title={!showText ? t("common.logout") : undefined}
          className={`mt-1 flex min-h-10 w-full items-center gap-3 rounded-lg border-l-4 border-transparent py-2 text-left text-sm font-medium text-blue-50 transition-colors duration-200 hover:bg-rose-600 hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
            showText ? "px-3" : "justify-center px-1"
          }`}
        >
          <LogOut size={20} aria-hidden="true" className="shrink-0" />
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${labelClasses}`}
          >
            {t("common.logout")}
          </span>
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
        className={`print-hidden sticky top-0 hidden h-dvh shrink-0 self-start flex-col bg-blue-700 text-white transition-[width] duration-300 ease-out lg:flex ${
          collapsed ? "w-[4.5rem]" : "w-64"
        }`}
      >
        <NavContent
          collapsed={collapsed}
          onCollapse={toggleCollapsed}
          onNavigate={() => {}}
        />
      </aside>

      <div
        className={`print-hidden fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? "" : "pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <button
          type="button"
          tabIndex={mobileOpen ? 0 : -1}
          aria-label={t("common.closeMenu")}
          onClick={onCloseMobile}
          className={`absolute inset-0 h-full w-full bg-slate-900/50 transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.dashboard")}
          className={`relative flex h-full w-72 max-w-[85vw] flex-col bg-blue-700 text-white shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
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
    </>
  );
}
