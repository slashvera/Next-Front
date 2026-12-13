import { controlClass } from "./fieldStyles";

export default function Input({ invalid = false, className = "", ...props }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={controlClass(invalid, className)}
      {...props}
    />
  );
}
