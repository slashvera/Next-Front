import "./globals.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-kr";
import { cookies } from "next/headers";
import { Toaster } from "react-hot-toast";
import Providers from "./providers";
import { LOCALE_COOKIE, resolveLocale } from "@/i18n/config";
import { translate } from "@/i18n/messages";

export async function generateMetadata() {
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value);
  const appName = translate(locale, "common.appName");
  const platform = translate(locale, "common.platform");

  return {
    title: {
      default: `${appName} · ${platform}`,
      template: `%s · ${appName}`,
    },
    description: translate(locale, "common.metaDescription"),
  };
}

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Providers initialLocale={locale}>{children}</Providers>
        <Toaster
          position="top-right"
          toastOptions={{
            ariaProps: { role: "status", "aria-live": "polite" },
          }}
        />
      </body>
    </html>
  );
}
