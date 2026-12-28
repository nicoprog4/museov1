import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./base.css";

/* Una sola familia en todo el sitio: la de la marca. */
const letra = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--fuente-letra", display: "swap" });

export const metadata: Metadata = {
  title: "Museo TOTTO: recorrido interactivo",
  description:
    "Recorre las cinco salas del Museo TOTTO, completa la actividad de cada una y planea tu visita a la Flagship Store de la Zona T, Bogotá.",
  icons: { icon: "/beta/icono.svg" },
  // La beta es una propuesta: no debe competir con el sitio oficial en los buscadores.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export default function LayoutBeta({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={letra.variable} lang="es">
      <body>{children}</body>
    </html>
  );
}
