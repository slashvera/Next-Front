export function Skeleton({ className = "", style }) {
  return <div aria-hidden="true" className={`skeleton ${className}`.trim()} style={style} />;
}

export function SkeletonText({ lines = 3, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton h-3"
          style={{ width: i === lines - 1 ? "60%" : "100%" }}
        />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5, className = "" }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className={className} aria-hidden="true">
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="px-4 py-3">
              <div
                className="skeleton h-3.5"
                style={{ width: c === 0 ? "70%" : c === cols - 1 ? "40%" : "55%" }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export default Skeleton;
