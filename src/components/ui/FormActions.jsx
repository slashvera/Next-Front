"use client";

import { Loader2 } from "lucide-react";
import { useI18n } from "@/i18n";
import Button from "./Button";

export default function FormActions({
  onCancel,
  onBack,
  onNext,
  isLast = true,
  isSubmitting = false,
  submitLabel,
  nextLabel,
  loadingLabel,
}) {
  const { t } = useI18n();

  return (
    <div className="sticky bottom-0 z-10 -mx-6 -mb-5 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
      <Button type="button" variant="secondary" onClick={onCancel}>
        {t("common.cancel")}
      </Button>

      <div className="flex items-center gap-2">
        {onBack ? (
          <Button type="button" variant="secondary" onClick={onBack}>
            {t("common.back")}
          </Button>
        ) : null}

        {isLast ? (
          <Button key="submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                {loadingLabel || t("common.saving")}
              </>
            ) : (
              submitLabel || t("common.save")
            )}
          </Button>
        ) : (
          <Button
            key="next"
            type="button"
            onClick={(event) => {
              event.preventDefault();
              onNext?.();
            }}
          >
            {nextLabel || t("common.next")}
          </Button>
        )}
      </div>
    </div>
  );
}
