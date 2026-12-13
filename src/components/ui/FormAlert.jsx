import { AlertCircle } from "lucide-react";

export default function FormAlert({ message, details = [] }) {
  if (!message && details.length === 0) return null;

  return (
    <div
      role="alert"
      className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        {message ? <p className="font-medium">{message}</p> : null}
        {details.length > 0 ? (
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs">
            {details.map((detail, index) => (
              <li key={index}>{detail}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
