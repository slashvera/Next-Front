"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import StudentSidebar from "@/components/StudentComponents/StudentSidebar";
import StudentHeader from "@/components/StudentComponents/StudentHeader";

export default function StudentLayout({ children }) {
  const [openPath, setOpenPath] = useState(null);
  const pathname = usePathname();
  const mobileOpen = openPath === pathname;

  return (
    <div data-role="student" className="flex h-screen w-full bg-[var(--bg)] overflow-hidden">
      <StudentSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setOpenPath(null)}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <StudentHeader onOpenMenu={() => setOpenPath(pathname)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
