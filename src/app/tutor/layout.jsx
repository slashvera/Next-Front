import TutorSidebar from "@/components/TutorComponents/TutorSidebar";
import TutorHeader from "@/components/TutorComponents/TutorHeader";

export default function TutorLayout({ children }) {
  return (
    <div data-role="tutor" className="flex h-screen w-full bg-[var(--bg)] overflow-hidden">
      <TutorSidebar />
      <div className="flex-1 flex flex-col">
        <TutorHeader />
        <main className="flex-1 overflow-auto p-4">{children}</main>
      </div>
    </div>
  );
}
