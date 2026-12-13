import { controlClass } from "./fieldStyles";

export default function Select({ invalid = false, className = "", children, ...props }) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={controlClass(invalid, `cursor-pointer ${className}`)}
      {...props}
    >
      {children}
    </select>
  );
}
