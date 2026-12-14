"use client";

import { useState } from "react";
import StudentList from "@/components/StudentComponents/StudentList";
import StudentForm from "@/components/StudentComponents/StudentForm";
import Modal from "@/components/Modal";
import { useI18n } from "@/i18n";

export default function StudentsPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [studentId, setstudentId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdd = () => {
    setstudentId(null);
    setOpen(true);
  };

  const handleEdit = (id) => {
    setstudentId(id);
    setOpen(true);
  };

  const handleSaved = () => {
    setOpen(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <StudentList onAdd={handleAdd} onEdit={handleEdit} refreshKey={refreshKey} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={studentId ? t("admin.students.editTitle") : t("admin.students.newTitle")}
        subtitle={t("admin.students.modalSubtitle")}
      >
        <StudentForm
          studentId={studentId}
          onClose={() => setOpen(false)}
          onSuccess={handleSaved}
        />
      </Modal>
    </>
  );
}
