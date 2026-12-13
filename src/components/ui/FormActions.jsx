import { Loader2 } from "lucide-react";
import { primaryButton, secondaryButton } from "./fieldStyles";

export default function FormActions({
  onCancel,
  onBack,
  onNext,
  isLast = true,
  isSubmitting = false,
  submitLabel = "Guardar",
  nextLabel = "Siguiente",
  loadingLabel = "Guardando...",
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-6 -mb-5 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white/95 px-6 py-4 backdrop-blur">
      <button type="button" onClick={onCancel} className={secondaryButton}>
        Cancelar
      </button>

      <div className="flex items-center gap-2">
        {onBack ? (
          <button type="button" onClick={onBack} className={secondaryButton}>
            Atrás
          </button>
        ) : null}

        {isLast ? (
          <button key="submit" type="submit" disabled={isSubmitting} className={primaryButton}>
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                {loadingLabel}
              </>
            ) : (
              submitLabel
            )}
          </button>
        ) : (
          <button
            key="next"
            type="button"
            onClick={(event) => {
              event.preventDefault();
              onNext?.();
            }}
            className={primaryButton}
          >
            {nextLabel}
          </button>
        )}
      </div>
    </div>
  );
}
