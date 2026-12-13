"use client";

import { useState } from "react";
import CursoList from "@/components/foradmin/CursoList";
import CursoForm from "@/components/foradmin/CursoForm";
import Modal from "@/components/Modal";

export default function CursosPage() {
  const [open, setOpen] = useState(false);
  const [cursoId, setCursoId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdd = () => {
    setCursoId(null); // modo creación
    setOpen(true);
  };

  const handleEdit = (id) => {
    setCursoId(id); // modo edición
    setOpen(true);
  };

  const handleSaved = () => {
    setOpen(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      {/* Lista de cursos, con callback para crear o editar */}
      <CursoList onAdd={handleAdd} onEdit={handleEdit} refreshKey={refreshKey} />

      {/* Modal con el formulario */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={cursoId ? "Editar curso" : "Nuevo curso"}
        subtitle="Identificación, periodo académico y costos."
      >
        <CursoForm
          cursoId={cursoId}
          onClose={() => setOpen(false)}
          onSuccess={handleSaved}
        />
      </Modal>
    </>
  );

}