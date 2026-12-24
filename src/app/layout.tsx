import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { GoogleAnalytics } from "@/shared/analytics/GoogleAnalytics";
import { SITE_ADDRESS } from "@/shared/site/site-address";
import { PersonStructuredData } from "./PersonStructuredData";
import "./globals.css";

const manrope = localFont({
  src: "./fonts/manrope-latin-variable.woff2",
  weight: "200 800",
  variable: "--font-text",
});
const michroma = localFont({
  src: "./fonts/michroma-latin-regular.woff2",
  variable: "--font-display",
});
const jetBrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin-medium.woff2",
  weight: "500",
  variable: "--font-code",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ADDRESS),
  alternates: { canonical: "/" },
  title: "Gabriel Falcão | Desenvolvedor Backend Java",
  description:
    "Portfólio de Gabriel Falcão, Desenvolvedor Backend Java com Spring Boot, sistemas distribuídos e AWS.",
  icons: { icon: "/icons/favicon-gabriel.svg", shortcut: "/icons/favicon-gabriel.svg" },
  openGraph: {
    title: "Gabriel Falcão | Desenvolvedor Backend Java",
    description: "Projetos e experiência em Backend Java, Spring Boot, sistemas distribuídos e AWS.",
    type: "website",
    url: "/",
    siteName: "Gabriel Falcão",
    locale: "pt_BR",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${manrope.variable} ${michroma.variable} ${jetBrainsMono.variable}`}
    >
      <body>
        {children}
        <PersonStructuredData />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
