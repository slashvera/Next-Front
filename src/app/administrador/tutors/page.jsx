"use client";
import TutorList from "@/components/TutorComponents/TutorList";
import TutorForm from "@/components/TutorComponents/TutorForm";
import { useState } from "react";
import Modal from "@/components/Modal";

export default function TutorsPage() {

    const [open, setOpen] = useState(false);
    const [tutorId, setTutorId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleAdd = () => {
        setTutorId(null); // modo creación
        setOpen(true);
    };

    const handleEdit = (id) => {
        setTutorId(id); // modo edición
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
            title={tutorId ? "Editar tutor" : "Agregar tutor"}
          >
            <TutorForm
              tutorId={tutorId} 
              onClose={() => setOpen(false)}
              onSuccess={handleSaved}
            />
          </Modal>
        </>
      );
}

