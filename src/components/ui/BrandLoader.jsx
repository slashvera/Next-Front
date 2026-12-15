"use client";

import Image from "next/image";
import logo from "@/assets/logo-mark.svg";

export default function BrandLoader({
  label,
  fullscreen = false,
  size = "md",
  className = "",
}) {
  const box = size === "lg" ? 72 : size === "sm" ? 40 : 56;
  const ring = Math.round(box * 1.7);

  const inner = (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center text-accent" style={{ width: ring, height: ring }}>
        <svg
          viewBox="0 0 48 48"
          width={ring}
          height={ring}
          className="absolute inset-0 nym-spin"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="20" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
          <path d="M44 24a20 20 0 0 0-20-20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div className="nym-breathe text-fg" style={{ width: box, height: box }}>
          <Image src={logo} alt="" width={box} height={box} className="h-full w-full object-contain" priority />
        </div>
      </div>
      {label ? <p className="text-sm font-medium text-fg-muted">{label}</p> : <span className="sr-only">Cargando</span>}
    </div>
  );

  if (fullscreen) {
    return <div className="flex min-h-[50vh] w-full items-center justify-center p-8">{inner}</div>;
  }
  return inner;
}
