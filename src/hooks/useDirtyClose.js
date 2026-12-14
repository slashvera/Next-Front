"use client";

import { useCallback } from "react";
import { useI18n } from "@/i18n";

export function useDirtyClose(isDirty, onClose) {
  const { t } = useI18n();

  return useCallback(() => {
    if (isDirty && !window.confirm(t("common.unsaved"))) {
      return;
    }
    onClose?.();
  }, [isDirty, onClose, t]);
}
