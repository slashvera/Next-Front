/**
 * Normaliza los errores de validación del backend hacia react-hook-form.
 * Devuelve el mensaje general y las claves de los campos con error.
 */
export function applyServerErrors(error, setError, fallbackMessage) {
  const data = error?.response?.data;
  const fieldKeys = [];

  if (typeof data === "string") {
    return { message: data, fieldKeys };
  }

  if (!data || typeof data !== "object") {
    return { message: fallbackMessage, fieldKeys };
  }

  Object.entries(data).forEach(([key, value]) => {
    if (key === "detail" || key === "non_field_errors") return;

    const message = Array.isArray(value) ? value[0] : value;
    if (!message || typeof message !== "string") return;

    setError(key, { type: "server", message });
    fieldKeys.push(key);
  });

  const general =
    data.detail ||
    (Array.isArray(data.non_field_errors) ? data.non_field_errors[0] : null) ||
    (fieldKeys.length > 0 ? null : fallbackMessage);

  return { message: general || fallbackMessage, fieldKeys };
}
