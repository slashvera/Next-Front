"use client";

import { AlertTriangle } from "lucide-react";
import Modal from "@/components/Modal";
import Button from "./Button";
import { useI18n } from "@/i18n";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "danger",
  busy = false,
}) {
  const { t } = useI18n();

  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            variant === "danger" ? "bg-rose-500/10 text-rose-600" : "bg-accent-soft text-blue-600"
          }`}
        >
          <AlertTriangle size={20} aria-hidden="true" />
        </span>
        <p className="pt-1 text-sm leading-relaxed text-fg-muted">{description}</p>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          {cancelLabel || t("common.cancel")}
        </Button>
        <Button variant={variant} onClick={onConfirm} loading={busy}>
          {confirmLabel || t("common.confirm")}
        </Button>
      </div>
    </Modal>
  );
}
