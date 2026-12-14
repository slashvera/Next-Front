export default function Card({
  as: Tag = "section",
  padded = true,
  className = "",
  children,
  ...props
}) {
  return (
    <Tag
      className={`rounded-xl border border-slate-200 bg-white shadow-sm ${
        padded ? "p-5" : ""
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
