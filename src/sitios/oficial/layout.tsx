import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Poppins } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./theme.css";
import "./experience.css";
import "./museum.css";
import { prefsBootScript } from "./experience/prefs";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

/* Serifa elegante: solo para el «1987» de la etiqueta de la cremallera. */
const yearFont = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-year",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Museo TOTTO — Totto Factory",
  description:
    "Conoce los productos de TOTTO que han marcado generaciones. Visita el Museo TOTTO en la Flagship Store de la Zona T, Bogotá: más de 30 años de historia de la marca.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={`${poppins.variable} ${yearFont.variable}`}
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
