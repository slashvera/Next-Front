"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import TutorSidebar from "@/components/TutorComponents/TutorSidebar";
import TutorHeader from "@/components/TutorComponents/TutorHeader";

export default function TutorLayout({ children }) {
  const [openPath, setOpenPath] = useState(null);
  const pathname = usePathname();
  const mobileOpen = openPath === pathname;

  return (
    <div data-role="tutor" className="flex h-screen w-full bg-[var(--bg)] overflow-hidden">
      <TutorSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setOpenPath(null)}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <TutorHeader onOpenMenu={() => setOpenPath(pathname)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
