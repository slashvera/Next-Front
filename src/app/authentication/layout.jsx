"use client";

import Image from "next/image";
import fondoLogin from "@/assets/fondoLogin.jpg";
import { useI18n } from "@/i18n";
import { LOCALES, LOCALE_META } from "@/i18n/config";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function AuthLayout({ children }) {
  const { t, locale, setLocale } = useI18n();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-xl md:grid-cols-2">
        {/* Barra superior: idioma + tema */}
        <div className="col-span-full flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-2">
          <ThemeToggle compact />
          <div role="group" aria-label={t("auth.language")} className="flex items-center gap-1">
            {LOCALES.map((item) => (
              <button
                key={item}
                type="button"
                lang={item}
                onClick={() => setLocale(item)}
                aria-pressed={locale === item}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  locale === item
                    ? "bg-blue-600 text-white"
                    : "text-[var(--fg-muted)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                {LOCALE_META[item].short}
              </button>
            ))}
          </div>
        </div>

        {/* Panel izquierdo (formulario) */}
        <div className="flex items-center justify-center bg-[var(--surface)] p-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>

        {/* Panel derecho (descripción clara) */}
        <div className="relative hidden flex-col justify-center overflow-hidden bg-blue-100 p-12 md:flex">
          <Image
            src={fondoLogin}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 50vw, 0px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/85 to-blue-200/85 dark:from-slate-900/80 dark:to-blue-950/80" />

          <div className="relative">
            <h2 className="mb-4 text-3xl font-bold text-fg dark:text-slate-100">{t("auth.panelTitle")}</h2>

            <p className="text-lg leading-relaxed text-fg-muted dark:text-slate-200">{t("auth.panelBody")}</p>

            <p className="mt-6 text-sm text-fg-muted dark:text-slate-300">{t("auth.panelNote")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
