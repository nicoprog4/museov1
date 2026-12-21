import type { Metadata } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./theme.css";
import "./experience.css";
import "./museum.css";
import { prefsBootScript } from "./experience/prefs";

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const displayFont = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TOTTO — Museo en movimiento",
  description:
    "Un recorrido por las historias, objetos y personas que llevan a Totto por el mundo. Bogotá, Colombia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={`${bodyFont.variable} ${displayFont.variable}`}
      data-scroll-behavior="smooth"
      lang="es"
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: prefsBootScript }} />
        {children}
      </body>
    </html>
  );
}
