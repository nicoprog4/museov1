/**
 * Piezas del mostrador. Los GLB se generan con `node archivo/mostrador/generate-luggage.mjs`
 * y son modelos ILUSTRATIVOS: no son escaneos, referencias ni productos en venta.
 * Para usar modelos oficiales de TOTTO, reemplaza el archivo en public/models/
 * manteniendo el nombre, o cambia `src`.
 */
export interface LuggagePiece {
  id: string;
  code: string;
  type: string;
  color: string;
  swatch: string;
  use: string;
  src: string;
  alt: string;
  orbit: string;
}

export const luggagePieces: LuggagePiece[] = [
  {
    id: "cabina",
    code: "P-01",
    type: "Maleta de cabina rígida",
    color: "Rojo Bogotá",
    swatch: "#d71920",
    use: "Viaje corto",
    src: "/models/cabina-rojo-bogota.glb",
    alt: "Modelo 3D ilustrativo de una maleta de cabina rígida roja con nervaduras, manija telescópica y cuatro ruedas",
    orbit: "28deg 78deg auto",
  },
  {
    id: "bodega",
    code: "P-02",
    type: "Maleta de bodega grande",
    color: "Negro Carbón",
    swatch: "#202022",
    use: "Viaje largo",
    src: "/models/bodega-negro-carbon.glb",
    alt: "Modelo 3D ilustrativo de una maleta de bodega grande negra con nervaduras horizontales y esquineras",
    orbit: "-32deg 78deg auto",
  },
  {
    id: "morral",
    code: "P-03",
    type: "Morral urbano",
    color: "Amarillo Señal",
    swatch: "#ffc72c",
    use: "Ciudad",
    src: "/models/morral-amarillo-senal.glb",
    alt: "Modelo 3D ilustrativo de un morral amarillo con bolsillo frontal, tirantes negros y tirador rojo",
    orbit: "24deg 76deg auto",
  },
  {
    id: "trolley",
    code: "P-04",
    type: "Trolley infantil",
    color: "Azul Andino",
    swatch: "#1d5fb8",
    use: "Niños",
    src: "/models/trolley-azul-andino.glb",
    alt: "Modelo 3D ilustrativo de un trolley infantil azul con ruedas grandes y acentos amarillos",
    orbit: "30deg 78deg auto",
  },
];
