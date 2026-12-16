"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { useI18n } from "@/i18n";

export default function AdminShell({ children }) {
  // El drawer se cierra solo al cambiar de ruta: guardamos la ruta en la que
  // se abrió y lo consideramos abierto únicamente si seguimos en ella.
  const [openPath, setOpenPath] = useState(null);
  const pathname = usePathname();
  const mobileOpen = openPath === pathname;
  const { t } = useI18n();

  return (
    <div data-role="admin" className="admin-shell flex min-h-dvh w-full overflow-x-clip bg-[var(--bg)]">
      <a href="#admin-main" className="skip-link">
        {t("common.skipToContent")}
      </a>

      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setOpenPath(null)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader onOpenMenu={() => setOpenPath(pathname)} />

        <main id="admin-main" className="admin-main flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
