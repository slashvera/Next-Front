"use client";

import { useState } from "react";
import UserList from "@/components/foradmin/UserList";
import UserCreateForm from "@/components/foradmin/UserCreateForm";
import UserForm from "@/components/foradmin/UserForm";
import Modal from "@/components/Modal";
import { useI18n } from "@/i18n";

export default function UsersPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdd = () => {
    setUserId(null);
    setOpen(true);
  };

  const handleEdit = (id) => {
    setUserId(id);
    setOpen(true);
  };

  const handleSaved = () => {
    setOpen(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <>
      <UserList onAdd={handleAdd} onEdit={handleEdit} refreshKey={refreshKey} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={userId ? t("admin.users.editTitle") : t("admin.users.newTitle")}
        subtitle={t("admin.users.modalSubtitle")}
      >
        {userId ? (
          <UserForm userId={userId} onClose={() => setOpen(false)} onSuccess={handleSaved} />
        ) : (
          <UserCreateForm onClose={() => setOpen(false)} onSuccess={handleSaved} />
        )}
      </Modal>
    </>
  );
}
