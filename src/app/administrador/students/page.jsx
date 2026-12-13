"use client";

import { useState } from "react";
import StudentList from "@/components/StudentComponents/StudentList";
import StudentForm from "@/components/StudentComponents/StudentForm";
import Modal from "@/components/Modal";

export default function StudentsPage() {
  const [open, setOpen] = useState(false);
  const [studentId, setstudentId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  //============ Manejadores =========/
  const handleAdd = () => {
    setstudentId(null); // modo creación
    setOpen(true);
  };

  const handleEdit = (id) => {
    setstudentId(id); // modo edición
    setOpen(true);
  };

  const handleSaved = () => {
    setOpen(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
     {/* Lista de estudiantes, con callback para crear o editar */}
      <StudentList onAdd={handleAdd} onEdit={handleEdit} refreshKey={refreshKey} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={studentId ? "Editar estudiante" : "Nuevo estudiante"}
        subtitle="Datos personales, contacto y cuenta de acceso."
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
