/**
 * Contenido del Museo TOTTO. Fuente: presentación «Página web museo_dic 2026_v3»
 * (Totto Factory). Las imágenes están en public/images/museo/.
 */

export interface Vitrine {
  title: string;
  image: string;
  alt: string;
}

/** Logo recortado sin márgenes; width/height son los del archivo (sirven para igualar su peso visual). */
export interface Logo {
  name: string;
  src: string;
  width: number;
  height: number;
}

export interface Exhibition {
  id: string;
  navLabel: string;
  title: string;
  dates: string;
  /** Rango de exhibición para el tablero (AAAA-MM). Sin rango = permanente. */
  start?: string;
  end?: string;
  paragraphs: string[];
  image: string;
  imageAlt: string;
  /** Medidas del archivo: la foto se muestra completa, en su propia proporción. */
  imageWidth: number;
  imageHeight: number;
  /** Logo o imagen secundaria junto al texto (p. ej. TOTTO × COC). */
  badge?: { image: string; alt: string; width: number; height: number };
  vitrines?: Vitrine[];
  logos?: Logo[];
  note?: string;
  layout: "split" | "panel";
}

export const museumIntro =
  "Conoce los productos de TOTTO que han marcado generaciones, desde el camino olímpico hasta colaboraciones con grandes artistas y deportistas colombianos. Visita la Flagship Store TOTTO en la zona T de Bogotá y recorre la exposición que reúne más de 30 años de historia de la marca.";

const img = (name: string) => `/images/museo/${name}`;

/** Orden por fecha de inicio; las permanentes (sin fecha) van al final. */
export const byStart = (a: { start?: string }, b: { start?: string }) =>
  (a.start ?? "9999").localeCompare(b.start ?? "9999");

const exhibitionList: Exhibition[] = [
  {
    id: "olimpicos",
    navLabel: "Olímpicos",
    title: "Olímpicos",
    dates: "Fechas de exhibición: julio – septiembre 2027",
    start: "2027-07",
    end: "2027-09",
    paragraphs: [
      "En el año 2004 en los Juegos Olímpicos de Atenas, TOTTO inició como patrocinador oficial del Comité Olímpico Colombiano (COC). En esta exposición conocerás los diseños más icónicos de los uniformes de estas justas, como el kimono Tokio de 2020 o la gabardina biodegradable de Paris 2024.",
      "Además, podrás descubrir la indumentaria de otras competencias que forman parte del ciclo olímpico y paralímpico, como los Juegos Panamericanos y los Juegos Bolivarianos.",
    ],
    image: img("totto-coc.png"),
    imageWidth: 571,
    imageHeight: 310,
    imageAlt: "TOTTO, patrocinador oficial del Comité Olímpico Colombiano",
    layout: "split",
    vitrines: [
      { title: "Kimono Tokio 2020", image: img("vitrina-kimono-tokio-2020.jpg"), alt: "Vitrina con el kimono de la delegación colombiana en Tokio 2020" },
      { title: "Gabardina Paris 2024", image: img("vitrina-gabardina-paris-2024.jpg"), alt: "Vitrina con la gabardina biodegradable de Paris 2024" },
      { title: "Camiseta Río 2016", image: img("vitrina-camiseta-rio-2016.jpg"), alt: "Vitrina con la camiseta amarilla de Río 2016" },
    ],
  },
  {
    id: "morrales",
    navLabel: "Morrales icónicos",
    title: "Morrales icónicos",
    dates: "Fechas de exhibición: enero – marzo 2027",
    start: "2027-01",
    end: "2027-03",
    paragraphs: [
      "Durante más de 30 años, TOTTO ha acompañado a varias generaciones. Sus morrales y accesorios han estado presentes en el primer día de clases, en el camino diario a la oficina y en viajes inolvidables.",
      "En esta exposición conocerás productos que quedaron en la memoria, como los morrales Áfrika, Light y Tank.",
    ],
    image: img("morrales-iconicos.jpg"),
    imageWidth: 2000,
    imageHeight: 1125,
    imageAlt: "Morral y canguro TOTTO rojos junto a amplificadores de música",
    layout: "split",
    vitrines: [
      { title: "Morral Totto Áfrika", image: img("vitrina-morral-afrika.jpg"), alt: "Vitrina con el morral Totto Áfrika rojo y su canguro" },
      { title: "Morral Totto Light", image: img("vitrina-morral-light.jpg"), alt: "Vitrina con el morral Totto Light negro" },
      { title: "Morral Totto Tank", image: img("vitrina-morral-tank.jpg"), alt: "Vitrina con el morral Totto Tank azul" },
    ],
  },
  {
    id: "licencias",
    navLabel: "Licencias",
    title: "Licencias",
    dates: "Fechas de exhibición: abril – junio 2027",
    start: "2027-04",
    end: "2027-06",
    paragraphs: [
      "Contamos con uno de los portafolios de licencias más amplios de la región, conectando con referentes globales del entretenimiento, el deporte y la cultura.",
      "En la exposición podrás conocer morrales como el de Mickey, Star Wars, Spider-Man o el Real Madrid.",
    ],
    image: img("licencias-galeria.jpg"),
    imageWidth: 1672,
    imageHeight: 941,
    imageAlt: "Galería curva con morrales de licencias: Bluey, Spider-Man, Avengers, Mickey Mouse, Star Wars, Sonic y más",
    layout: "split",
    logos: [
      { name: "Disney", src: img("licencias/disney-letras.png"), width: 656, height: 272 },
      { name: "Marvel", src: img("licencias/marvel-letras.png"), width: 800, height: 286 },
      { name: "Lucasfilm", src: img("licencias/lucasfilm.png"), width: 800, height: 252 },
      { name: "Universal", src: img("licencias/universal.png"), width: 705, height: 400 },
      { name: "Paramount", src: img("licencias/paramount.png"), width: 477, height: 400 },
      { name: "Real Madrid", src: img("licencias/real-madrid.png"), width: 291, height: 400 },
      { name: "FC Barcelona", src: img("licencias/fc-barcelona.png"), width: 395, height: 400 },
      { name: "SEGA", src: img("licencias/sega.png"), width: 800, height: 301 },
      { name: "Netflix", src: img("licencias/netflix.png"), width: 800, height: 215 },
    ],
  },
  {
    id: "colaboraciones",
    navLabel: "Colaboraciones",
    title: "Colaboraciones",
    dates: "Fechas de exhibición: octubre – diciembre 2027",
    start: "2027-10",
    end: "2027-12",
    paragraphs: [
      "En cada colaboración hay una historia compartida. TOTTO se ha unido a artistas, diseñadores y deportistas para crear colecciones que celebran el talento y la identidad del país.",
      "En esta exposición conocerás algunas de estas piezas, como las colecciones creadas con Karol G, Mariana Pajón y artistas como Viviana Grondona.",
    ],
    image: img("colaboraciones.jpg"),
    imageWidth: 880,
    imageHeight: 492,
    imageAlt: "Exhibidores iluminados en verde, rojo y azul con morrales de colecciones colaborativas",
    layout: "split",
  },
  {
    id: "simulador",
    navLabel: "Simulador",
    title: "Simulador",
    dates: "Permanente",
    paragraphs: [
      "En 1996, TOTTO patrocinó a Juan Pablo Montoya cuando el piloto colombiano competía en la Fórmula 3 británica, antes de dar el salto a categorías mayores y a la Fórmula 1.",
      "En el museo encontrarás una réplica de su monoplaza, donde podrás ponerte al volante, competir y medir tu tiempo en la pista.",
    ],
    image: img("simulador-montoya.jpeg"),
    imageWidth: 1634,
    imageHeight: 962,
    imageAlt: "Réplica del monoplaza TOTTO de Juan Pablo Montoya frente a una pantalla de simulación de carreras",
    note: "Accede al simulador presentando la factura de una compra realizada el mismo día en la tienda.",
    layout: "panel",
  },
  {
    id: "tienda",
    navLabel: "Tienda",
    title: "Tienda",
    dates: "Permanente",
    paragraphs: [
      "Descubre y adquiere una selección de productos icónicos de TOTTO que han marcado diferentes épocas de la marca.",
    ],
    image: img("tienda.jpg"),
    imageWidth: 1024,
    imageHeight: 900,
    imageAlt: "Mini morrales TOTTO de colores sobre un álbum de recuerdos con fotografías y boletas",
    layout: "split",
  },
];

/** Barra, salas, numeración y calendario usan este mismo orden: basta con cambiar las fechas. */
export const exhibitions = [...exhibitionList].sort(byStart);

export const visitInfo = {
  place: { title: "Flagship Store TOTTO - tercer piso", detail: "Zona T - Bogotá Colombia" },
  hours: [
    { days: "Lunes a sábados", time: "10:00 a.m. a 8:00 p.m." },
    { days: "Domingos", time: "11:00 a.m. a 7:00 p.m." },
  ],
  entry: "Entrada libre",
  guided: {
    title: "Visitas guiadas",
    text: "Descubre la historia de TOTTO y de cada producto a través de nuestras visitas guiadas. Modalidad dirigida a empresas, colegios e instituciones de educación superior.",
    schedule: "Lunes a viernes de 8:00 a 10:00 a.m.",
  },
  address: "Calle 83 #12 - 49",
};

export const allies: Logo[] = [
  { name: "Comité Olímpico Colombiano", src: img("aliados/comite-olimpico-colombiano.png"), width: 424, height: 400 },
  { name: "Hyatt Place", src: img("aliados/hyatt-place.png"), width: 351, height: 376 },
  { name: "avianca lifemiles", src: img("aliados/avianca-lifemiles.png"), width: 400, height: 157 },
  { name: "Compensar", src: img("aliados/compensar.png"), width: 576, height: 367 },
  { name: "Universidad de los Andes", src: img("aliados/uniandes.png"), width: 341, height: 132 },
  { name: "Pontificia Universidad Javeriana", src: img("aliados/javeriana.png"), width: 98, height: 126 },
  { name: "Universidad del Rosario", src: img("aliados/rosario.png"), width: 252, height: 283 },
];

export const contactEmail = "innovatte.totto@totto.com";

export const faqs = [
  {
    q: "¿Dónde queda el Museo TOTTO?",
    a: "En el tercer piso de la Flagship Store TOTTO de la Zona T, Calle 83 #12 - 49, Bogotá.",
  },
  {
    q: "¿Cuál es el horario?",
    a: "Lunes a sábados de 10:00 a.m. a 8:00 p.m. y domingos de 11:00 a.m. a 7:00 p.m.",
  },
  { q: "¿Tiene costo la entrada?", a: "No. La entrada es libre." },
  {
    q: "¿Cómo accedo al simulador?",
    a: "Presentando la factura de una compra realizada el mismo día en la tienda.",
  },
  {
    q: "¿Ofrecen visitas guiadas?",
    a: "Sí, para empresas, colegios e instituciones de educación superior, de lunes a viernes de 8:00 a 10:00 a.m. Encuentras cómo pedirla en la sección «Solicita tu visita guiada» de esta página.",
  },
];
