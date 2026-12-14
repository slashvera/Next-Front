"use client";

import { useState } from "react";
import CursoList from "@/components/foradmin/CursoList";
import CursoForm from "@/components/foradmin/CursoForm";
import Modal from "@/components/Modal";
import { useI18n } from "@/i18n";

export default function CursosPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [cursoId, setCursoId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdd = () => {
    setCursoId(null);
    setOpen(true);
  };

  const handleEdit = (id) => {
    setCursoId(id);
    setOpen(true);
  };

  const handleSaved = () => {
    setOpen(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <CursoList onAdd={handleAdd} onEdit={handleEdit} refreshKey={refreshKey} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={cursoId ? t("admin.courses.editTitle") : t("admin.courses.newTitle")}
        subtitle={t("admin.courses.modalSubtitle")}
      >
        <CursoForm cursoId={cursoId} onClose={() => setOpen(false)} onSuccess={handleSaved} />
      </Modal>
    </>
  );
}
