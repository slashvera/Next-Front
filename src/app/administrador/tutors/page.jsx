"use client";

import { useState } from "react";
import TutorList from "@/components/TutorComponents/TutorList";
import TutorForm from "@/components/TutorComponents/TutorForm";
import Modal from "@/components/Modal";
import { useI18n } from "@/i18n";

export default function TutorsPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [tutorId, setTutorId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdd = () => {
    setTutorId(null);
    setOpen(true);
  };

  const handleEdit = (id) => {
    setTutorId(id);
    setOpen(true);
  };

  const handleSaved = () => {
    setOpen(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <TutorList onAdd={handleAdd} onEdit={handleEdit} refreshKey={refreshKey} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={tutorId ? t("admin.tutors.editTitle") : t("admin.tutors.newTitle")}
        subtitle={t("admin.tutors.modalSubtitle")}
      >
        <TutorForm tutorId={tutorId} onClose={() => setOpen(false)} onSuccess={handleSaved} />
      </Modal>
    </>
  );
}
