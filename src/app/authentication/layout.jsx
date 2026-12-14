"use client";

import Image from "next/image";
import fondoLogin from "@/assets/fondoLogin.jpg";
import { useI18n } from "@/i18n";
import { LOCALES, LOCALE_META } from "@/i18n/config";

export default function AuthLayout({ children }) {
  const { t, locale, setLocale } = useI18n();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-200 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        {/* Selector de idioma: útil antes de iniciar sesión */}
        <div
          role="group"
          aria-label={t("auth.language")}
          className="col-span-full flex items-center justify-end gap-1 border-b border-slate-100 bg-white px-4 py-2"
        >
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
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {LOCALE_META[item].short}
            </button>
          ))}
        </div>

        {/* Panel izquierdo (formulario) */}
        <div className="flex items-center justify-center bg-white p-10">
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
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/85 to-blue-200/85" />

          <div className="relative">
            <h2 className="mb-4 text-3xl font-bold text-slate-800">{t("auth.panelTitle")}</h2>

            <p className="text-lg leading-relaxed text-slate-700">{t("auth.panelBody")}</p>

            <p className="mt-6 text-sm text-slate-600">{t("auth.panelNote")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
