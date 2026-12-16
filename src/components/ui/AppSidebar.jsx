"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut, SlidersHorizontal, X } from "lucide-react";
import { MdMenuOpen } from "react-icons/md";
import LogoNym from "@/components/ui/LogoNym";
import { useI18n } from "@/i18n";

function isActivePath(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function itemClasses(active, showText) {
  return `group flex min-h-10 items-center gap-3 rounded-lg border-l-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
    showText ? "px-3" : "justify-center px-1"
  } ${
    active
      ? "border-white bg-role-active text-white shadow-lg"
      : "border-transparent text-white/90 hover:bg-white/10 hover:text-white"
  }`;
}

function NavContent({
  items,
  homePath,
  preferencesHref,
  collapsed,
  mobile,
  onNavigate,
  onCollapse,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const { t } = useI18n();
  const showText = mobile || !collapsed;
  const labelClasses = showText ? "max-w-40 opacity-100" : "max-w-0 opacity-0";

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.assign("/authentication/login");
  };

  return (
    <>
      <div
        className={`flex h-16 items-center gap-2 ${
          !mobile && collapsed ? "justify-center px-1" : "justify-between px-3"
        }`}
      >
        <Link
          href={homePath}
          onClick={onNavigate}
          className={`min-w-0 items-center gap-2 rounded-md focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
            !mobile && collapsed ? "hidden" : "flex"
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface p-0.5 text-fg">
            <LogoNym className="h-full w-full" />
          </span>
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
            className="rounded-md p-2 text-white/90 transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
          >
            <X size={20} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCollapse}
            aria-label={collapsed ? t("common.openMenu") : t("common.closeMenu")}
            aria-expanded={!collapsed}
            className="hidden rounded-md p-2 text-white/90 transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 lg:inline-flex"
          >
            <MdMenuOpen
              size={22}
              aria-hidden="true"
              className={`transition-transform duration-300 ease-out ${collapsed ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      <nav aria-label={t("common.platform")} className="mt-2 flex-1 overflow-y-auto px-2">
        <ul className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.path);
            const label = t(item.labelKey);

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
                  <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${labelClasses}`}>
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-2 border-t border-white/25 px-2 pb-3 pt-3">
        <Link
          href={preferencesHref}
          onClick={onNavigate}
          aria-current={isActivePath(pathname, preferencesHref) ? "page" : undefined}
          aria-label={!showText ? t("nav.preferences") : undefined}
          title={!showText ? t("nav.preferences") : undefined}
          className={itemClasses(isActivePath(pathname, preferencesHref), showText)}
        >
          <SlidersHorizontal size={20} aria-hidden="true" className="shrink-0" />
          <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${labelClasses}`}>
            {t("nav.preferences")}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          aria-label={!showText ? t("common.logout") : undefined}
          title={!showText ? t("common.logout") : undefined}
          className={`mt-1 flex min-h-10 w-full items-center gap-3 rounded-lg border-l-4 border-transparent py-2 text-left text-sm font-medium text-white/90 transition-colors duration-200 hover:bg-rose-600 hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-white/30 ${
            showText ? "px-3" : "justify-center px-1"
          }`}
        >
          <LogOut size={20} aria-hidden="true" className="shrink-0" />
          <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${labelClasses}`}>
            {t("common.logout")}
          </span>
        </button>
      </div>
    </>
  );
}

export default function AppSidebar({
  items,
  homePath,
  preferencesHref,
  label,
  collapseStorageKey = "nym_nav_collapsed",
  mobileOpen = false,
  onCloseMobile,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const closeRef = useRef(null);
  const { t } = useI18n();

  useEffect(() => {
    try {
      // Sincronización tras montar: evita desajustes de hidratación con el HTML del servidor.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(window.localStorage.getItem(collapseStorageKey) === "1");
    } catch {
      // Sin almacenamiento: menú expandido.
    }
  }, [collapseStorageKey]);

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
        window.localStorage.setItem(collapseStorageKey, next ? "1" : "0");
      } catch {
        // Ignorar.
      }
      return next;
    });
  };

  const closeMobile = () => onCloseMobile?.();

  return (
    <>
      <aside
        aria-label={label}
        className={`print-hidden sticky top-0 hidden h-dvh shrink-0 self-start flex-col bg-role text-white transition-[width] duration-300 ease-out lg:flex ${
          collapsed ? "w-[4.5rem]" : "w-64"
        }`}
      >
        <NavContent
          items={items}
          homePath={homePath}
          preferencesHref={preferencesHref}
          collapsed={collapsed}
          mobile={false}
          onNavigate={closeMobile}
          onCollapse={toggleCollapsed}
          onCloseMobile={closeMobile}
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
          onClick={closeMobile}
          className={`absolute inset-0 h-full w-full bg-slate-900/50 transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className={`relative flex h-full w-72 max-w-[85vw] flex-col bg-role text-white shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <span ref={closeRef} tabIndex={-1} className="sr-only">
            {t("common.closeMenu")}
          </span>
          <NavContent
            items={items}
            homePath={homePath}
            preferencesHref={preferencesHref}
            collapsed={false}
            mobile
            onNavigate={closeMobile}
            onCollapse={() => {}}
            onCloseMobile={closeMobile}
          />
        </aside>
      </div>
    </>
  );
}
