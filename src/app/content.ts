export interface ExhibitCard {
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  imageLabel?: string;
  sourceLabel: string;
  sourceUrl?: string;
  visual?: "bicycle" | "record";
}

export interface ExhibitRoom {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  cards: ExhibitCard[];
}

export const exhibits: ExhibitRoom[] = [
  {
    id: "historia",
    number: "01",
    eyebrow: "ORIGEN · OFICIO · EVOLUCIÓN",
    title: "De Bogotá a cada camino",
    description:
      "Una marca se cuenta a través de sus ideas, sus objetos y las personas que los hicieron parte de la vida diaria. Desliza para recorrer las imágenes de archivo compartidas para este proyecto.",
    cards: [
      {
        title: "Accesorios que cuentan época",
        description:
          "Aviso impreso con accesorios y una bicicleta. La imagen fue aportada para el museo; su fecha, campaña y referencias de producto requieren cotejo con el archivo de TOTTO.",
        image: "/images/archive/publicidad-accesorios-90.jpg",
        imageAlt:
          "Aviso impreso de accesorios TOTTO, compartido como referencia de archivo",
        imageLabel: "Archivo aportado · fecha pendiente",
        sourceLabel: "Imagen entregada por el equipo del proyecto",
      },
      {
        title: "Vive el agua. Vive la tierra.",
        description:
          "Una campaña outdoor de estilo noventero conecta aventura, producto y paisaje. El año 1990 proviene del nombre del archivo compartido y todavía debe verificarse.",
        image: "/images/archive/campana-outdoor-1990.jpg",
        imageAlt:
          "Tres piezas gráficas de campaña outdoor TOTTO con actividades al aire libre",
        imageLabel: "Campaña atribuida a 1990 · validar",
        sourceLabel: "Imagen entregada por el equipo del proyecto",
      },
      {
        title: "1987: el comienzo que debemos documentar",
        description:
          "La entrada de Wikipedia sobre TOTTO registra 1987 como año de fundación. La fecha es una pista de investigación, no reemplaza la cronología oficial de la marca.",
        image: "/images/archive/publicidad-accesorios-90.jpg",
        imageAlt:
          "Detalle de un anuncio impreso de accesorios TOTTO usado como referencia visual",
        imageLabel: "Referencia visual · año por confirmar",
        sourceLabel: "Wikipedia · artículo sobre TOTTO",
        sourceUrl: "https://es.wikipedia.org/wiki/Totto",
      },
    ],
  },
  {
    id: "olimpicos",
    number: "02",
    eyebrow: "COLOMBIA EN EL ESCENARIO OLÍMPICO",
    title: "El morral va contigo. El orgullo, también.",
    description:
      "La sala conecta la memoria deportiva del país con las colecciones para aficionados que TOTTO sí ha publicado. Una camiseta de afición no es lo mismo que un uniforme oficial de competencia.",
    cards: [
      {
        title: "Una pared de veinte años",
        description:
          "El panel de la fotografía dice “Trayectoria Olímpica 20 años · 2004–2024”. La imagen fue aportada por el usuario; los años, identidades y vínculo institucional aún requieren validación.",
        image: "/images/archive/panel-trayectoria-olimpica.jpg",
        imageAlt:
          "Panel fotográfico aportado por el usuario con el título Trayectoria Olímpica 20 años, 2004–2024",
        imageLabel: "Panel aportado · datos por validar",
        sourceLabel: "Imagen entregada por el equipo del proyecto",
      },
      {
        title: "Mariana Pajón: tres medallas olímpicas",
        description:
          "El Comité Olímpico Colombiano registra dos oros y una plata en cuatro Juegos Olímpicos. Es la historia de Mariana y del deporte colombiano; no demuestra que TOTTO haya patrocinado su bicicleta o su equipamiento.",
        image:
          "https://olimpicocol.co/web/wp-content/uploads/2024/08/Mariana-Pajon-y-Mateo-Carmona-Paris-2024-2-1200x675.jpg",
        imageAlt:
          "Mariana Pajón y Mateo Carmona en París 2024, fotografía publicada por el Comité Olímpico Colombiano",
        imageLabel: "París 2024 · COC",
        sourceLabel: "Comité Olímpico Colombiano · nota y fotografía",
        sourceUrl:
          "https://olimpicocol.co/web/mariana-pajon-en-el-corazon-de-un-pais/",
      },
      {
        title: "Colecciones para alentar a Colombia",
        description:
          "El catálogo oficial de TOTTO ha publicado una colección dedicada al Comité Olímpico Colombiano y productos de afición. No atribuye esas prendas como uniformes usados por atletas en competencia.",
        image:
          "https://tottoco.vtexassets.com/assets/vtex.file-manager-graphql/images/bb6106e0-bf34-4377-9b38-5d5f59fd9703___5cb5f61b1628ff2f5603db8f1afa47f8.jpg",
        imageAlt:
          "Imagen de la colección Somos Fans de Nuestro País en la tienda oficial TOTTO Colombia",
        imageLabel: "Colección de afición · TOTTO",
        sourceLabel: "Tienda oficial TOTTO Colombia · Colección Olímpicos",
        sourceUrl: "https://co.totto.com/olimpicos",
      },
    ],
  },
  {
    id: "colaboraciones",
    number: "03",
    eyebrow: "DISEÑO · MÚSICA · CULTURA",
    title: "Cuando el diseño se encuentra",
    description:
      "Esta sala está preparada para contar colaboraciones reales con artistas, con su nombre, pieza, fecha y fuente. No encontramos una confirmación pública fiable de una colección TOTTO x Karol G; no la presentamos como un lanzamiento.",
    cards: [
      {
        title: "El lenguaje gráfico de una campaña",
        description:
          "Las imágenes de los noventa muestran un universo visual outdoor, no una colaboración artística identificada. Artista, autoría y fecha quedan pendientes de confirmar.",
        image: "/images/archive/campana-outdoor-1990.jpg",
        imageAlt:
          "Piezas gráficas outdoor compartidas como referencia para la sala de diseño",
        imageLabel: "Gráfica de archivo · autoría pendiente",
        sourceLabel: "Imagen entregada por el equipo del proyecto",
      },
      {
        title: "Una vitrina que todavía no existe",
        description:
          "Esta imagen generada con IA sirve para imaginar una experiencia visual. No muestra una tienda real, una colección auténtica ni una colaboración con un artista.",
        image: "/images/archive/vitrina-colaboraciones-concepto-ia.jpg",
        imageAlt:
          "Concepto generado con IA de una vitrina colorida de morrales; no representa un local real",
        imageLabel: "Concepto generado con IA · no es archivo",
        sourceLabel: "Imagen de concepto entregada por el equipo del proyecto",
      },
      {
        title: "Del anuncio al objeto",
        description:
          "La publicidad de accesorios permite investigar cómo se comunicaba el diseño de la marca. Para hablar de artistas o licencias hacen falta campañas y créditos verificables.",
        image: "/images/archive/publicidad-accesorios-90.jpg",
        imageAlt:
          "Anuncio impreso de accesorios y productos TOTTO compartido como material de referencia",
        imageLabel: "Pieza aportada · no acredita una colaboración",
        sourceLabel: "Imagen entregada por el equipo del proyecto",
      },
    ],
  },
  {
    id: "objetos",
    number: "04",
    eyebrow: "PIEZAS · PROCEDENCIA · MEMORIA",
    title: "Lo que llevamos también cuenta",
    description:
      "Una vitrina memorable empieza con objetos auténticos y una historia que pueda comprobarse. Estas piezas propuestas están marcadas como pendientes hasta confirmar existencia, procedencia, préstamo y derechos de imagen.",
    cards: [
      {
        title: "La bicicleta del anuncio",
        description:
          "La publicidad aportada incluye una bicicleta, pero no la identifica como propiedad de Mariana Pajón ni como una pieza del museo. No debe confundirse con la bicicleta que mencionas.",
        image: "/images/archive/publicidad-accesorios-90.jpg",
        imageAlt:
          "Bicicleta que aparece dentro del anuncio impreso de accesorios TOTTO aportado por el usuario",
        imageLabel: "Anuncio · no es la bicicleta de Mariana",
        sourceLabel: "Imagen entregada por el equipo del proyecto",
      },
      {
        title: "Así podría verse la sala",
        description:
          "Referencia visual aportada para imaginar una exposición. No confirma que exista este montaje, que los objetos sean de TOTTO o que una bicicleta exhibida pertenezca a una atleta.",
        image: "/images/archive/museo-olimpico-concepto.jpg",
        imageAlt:
          "Propuesta visual de una sala deportiva con vitrinas y bicicletas; montaje y objetos sin verificar",
        imageLabel: "Referencia de montaje · no es foto verificada",
        sourceLabel: "Imagen de referencia entregada por el equipo del proyecto",
      },
      {
        title: "Bicicleta de Mariana Pajón",
        description:
          "Su trayectoria olímpica está documentada por el COC. No encontramos una fuente que confirme que la bicicleta mencionada haya sido entregada por TOTTO o que forme parte de esta colección. Falta procedencia y autorización.",
        visual: "bicycle",
        imageLabel: "Pieza propuesta · por verificar",
        sourceLabel: "Ver trayectoria de Mariana Pajón en el COC",
        sourceUrl: "https://olimpicocol.co/web/el-legado-de-mariana-pajon/",
      },
      {
        title: "El disco de oro",
        description:
          "No encontramos documentación pública que vincule un disco de oro con TOTTO o con esta exposición. Antes de anunciarlo hay que confirmar artista, destinatario, historia de la pieza y permiso de exhibición.",
        visual: "record",
        imageLabel: "Pieza propuesta · por verificar",
        sourceLabel: "Investigación de archivo pendiente",
      },
    ],
  },
];

export const historyMilestones = [
  {
    year: "1987",
    title: "Origen de la marca",
    description:
      "Año de fundación registrado en Wikipedia; confirmar la fecha y el relato con la historia corporativa de TOTTO.",
  },
  {
    year: "2004–2024",
    title: "Veinte años de trayectoria olímpica",
    description:
      "El rango aparece en el panel fotográfico aportado. Verificar continuidad de la alianza, atletas y piezas con TOTTO y el COC.",
  },
  {
    year: "PARÍS 2024",
    title: "Colección para aficionados",
    description:
      "La tienda oficial publicó productos vinculados al COC y a París 2024; no son prueba de uniformes de competencia.",
  },
];
