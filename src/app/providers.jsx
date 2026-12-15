"use client";

import { SessionProvider } from "next-auth/react";
import { I18nProvider } from "@/i18n";
import { PreferencesProvider } from "@/preferences";

export default function Providers({ children, initialLocale, initialTheme }) {
  return (
    <SessionProvider>
      <I18nProvider initialLocale={initialLocale}>
        <PreferencesProvider initialTheme={initialTheme}>{children}</PreferencesProvider>
      </I18nProvider>
    </SessionProvider>
  );
}
