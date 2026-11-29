import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/AppShell";
import { es } from "@/i18n/es";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { THEME_SCRIPT } from "@/services/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: es.app.title,
  description: es.app.tagline,
};

export const viewport: Viewport = { themeColor: "#1f2a1f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // El script de tema modifica <html> antes de que React tome control.
    <html lang="es" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <LanguageProvider>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
