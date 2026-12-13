"use client";

import { useCallback } from "react";

export function useDirtyClose(isDirty, onClose) {
  return useCallback(() => {
    if (isDirty && !window.confirm("Hay cambios sin guardar. ¿Quieres descartarlos?")) {
      return;
    }
    onClose?.();
  }, [isDirty, onClose]);
}
