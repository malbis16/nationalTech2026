import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppShell } from "@/components/AppShell";
import { es } from "@/i18n/es";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { THEME_SCRIPT } from "@/services/theme";
import "./globals.css";

// Geist (SIL OFL 1.1), incluida en el proyecto para no depender de la red.
const sans = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--font-geist",
  weight: "100 900",
});
const mono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  description: es.app.tagline,
};

export const viewport: Viewport = { themeColor: "#1f2a1f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // El script de tema modifica <html> antes de que React tome control.
    <html
      lang="es"
      className={`${sans.variable} ${mono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <LanguageProvider>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
