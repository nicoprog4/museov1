// «sitio-activo» no es un paquete: next.config.ts lo dirige a src/sitios/oficial o src/sitios/beta.
declare module "sitio-activo/layout" {
  import type { Metadata, Viewport } from "next";
  import type { ReactNode } from "react";
  export const metadata: Metadata;
  export const viewport: Viewport;
  export default function Layout(props: { children: ReactNode }): ReactNode;
}

declare module "sitio-activo/page" {
  import type { ReactNode } from "react";
  export default function Page(): ReactNode;
}
