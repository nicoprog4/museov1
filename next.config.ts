import type { NextConfig } from "next";

/**
 * Dos sitios, un solo repositorio. La variable SITIO elige cuál se construye:
 *   SITIO=oficial (o sin definir) → src/sitios/oficial
 *   SITIO=beta                    → src/sitios/beta
 * Solo se incluye el código, los estilos y las fuentes del sitio elegido.
 */
const sitio = process.env.SITIO?.trim() || "oficial";
if (sitio !== "oficial" && sitio !== "beta") {
  throw new Error(`SITIO="${sitio}" no existe. Usa "oficial" o "beta".`);
}

const nextConfig: NextConfig = {
  // Carpetas distintas en tu computador para poder tener los dos sitios abiertos a la vez.
  distDir: sitio === "beta" && !process.env.VERCEL && !process.env.CI ? ".next-beta" : ".next",
  // El botón de Next en desarrollo tapa la barra de la beta.
  ...(sitio === "beta" ? { devIndicators: false as const } : {}),
  turbopack: {
    resolveAlias: {
      "sitio-activo/layout": `./src/sitios/${sitio}/layout.tsx`,
      "sitio-activo/page": `./src/sitios/${sitio}/page.tsx`,
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "olimpicocol.co",
      },
      {
        protocol: "https",
        hostname: "tottoco.vtexassets.com",
      },
    ],
  },
};

export default nextConfig;
