import type { IdParche } from "../../tipos";
import type { Lugares } from "./tu-morral";

const W = 1080;
const H = 1350;

function carga(src: string): Promise<HTMLImageElement> {
  return new Promise((bien, mal) => {
    const img = new Image();
    img.onload = () => bien(img);
    img.onerror = mal;
    img.src = src;
  });
}

/** Arma una imagen vertical con el morral y sus parches, y la comparte o la descarga. */
export async function guardaImagen(
  morral: HTMLElement,
  parches: IdParche[],
  lugares: Lugares,
): Promise<"guardada" | "compartida" | "error"> {
  try {
    const lienzo = document.createElement("canvas");
    lienzo.width = W;
    lienzo.height = H;
    const ctx = lienzo.getContext("2d")!;
    ctx.fillStyle = "#f4f4f2";
    ctx.fillRect(0, 0, W, H);

    const alto = 960;
    const ancho = (alto * 485) / 587;
    const x0 = (W - ancho) / 2;
    const y0 = 70;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(await carga("/beta/light.webp"), x0, y0, ancho, alto);

    const dibujos = morral.querySelectorAll<SVGSVGElement>("[data-gesto] svg");
    const lado = ancho * 0.21;
    for (const [i, id] of parches.entries()) {
      const copia = dibujos[i].cloneNode(true) as SVGSVGElement;
      copia.setAttribute("width", "400");
      copia.setAttribute("height", "400");
      const img = await carga(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copia))}`);
      const { x, y, giro } = lugares[id];
      ctx.save();
      ctx.translate(x0 + (ancho * x) / 100, y0 + (alto * y) / 100);
      ctx.rotate((giro * Math.PI) / 180);
      ctx.drawImage(img, -lado / 2, -lado / 2, lado, lado);
      ctx.restore();
    }

    const familia = getComputedStyle(morral).fontFamily;
    ctx.textAlign = "center";
    ctx.fillStyle = "#141414";
    ctx.font = `600 60px ${familia}`;
    ctx.fillText("Mi recorrido por el Museo TOTTO", W / 2, 1150, W - 100);
    ctx.fillStyle = "#5f5f5c";
    ctx.font = `400 34px ${familia}`;
    ctx.fillText("Flagship Store, Zona T, Bogotá", W / 2, 1210);
    ctx.fillStyle = "#d71920";
    ctx.fillRect(W / 2 - 60, 1262, 120, 8);

    const blob = await new Promise<Blob>((bien, mal) => lienzo.toBlob((b) => (b ? bien(b) : mal()), "image/png"));
    const archivo = new File([blob], "mi-morral-totto.png", { type: "image/png" });
    if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [archivo] })) {
      try {
        await navigator.share({ files: [archivo] });
      } catch (error) {
        if ((error as Error).name !== "AbortError") throw error;
      }
      return "compartida";
    }
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = archivo.name;
    enlace.click();
    window.setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
    return "guardada";
  } catch {
    return "error";
  }
}
