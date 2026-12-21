import Image from "next/image";
import { exhibits, historyMilestones } from "./content";
import { ArrowIcon } from "./icons";
import { ReservationForm } from "./reservation-form";
import { RoomCarousel } from "./room-carousel";
import { Conveyor, MotionLayer } from "./experience/motion-layer";
import { GalleryMotion } from "./experience/gallery-motion";
import { MuseumMap } from "./experience/museum-map";
import { Showroom } from "./experience/showroom";
import { VisitPanel } from "./experience/visit-panel";
import { ZipperHero } from "./experience/zipper-hero";

const mapLabels: Record<string, string> = {
  historia: "Historia",
  olimpicos: "Olímpicos",
  colaboraciones: "Colaboraciones",
  objetos: "Objetos",
};
const mapRooms = exhibits.map((room) => ({
  id: room.id,
  number: room.number,
  label: mapLabels[room.id] ?? room.title,
}));

const conveyorStops = [
  "SALA 01 · HISTORIA",
  "SALA 02 · JUEGOS OLÍMPICOS",
  "SALA 03 · COLABORACIONES",
  "SALA 04 · OBJETOS",
  "ZONA T · BOGOTÁ",
];

const mapsUrl =
  "https://www.google.com/maps/dir/?api=1&destination=TOTTO+Flagship+Store%2C+Zona+T%2C+Bogot%C3%A1&destination_place_id=ChIJjWg5SPWaP44RTHDTnKWrnZ8";
const reservationEmail = "";
const privacyNoticePublished = false;

export default function Home() {
  return (
    <main>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <header className="site-header">
        <a aria-label="TOTTO Museo, inicio" className="wordmark" href="#inicio">
          TOTTO<span>®</span>
          <small>MUSEO EN MOVIMIENTO</small>
        </a>
        <nav aria-label="Salas del museo" className="desktop-nav">
          <a href="#historia">Historia</a>
          <a href="#olimpicos">Juegos Olímpicos</a>
          <a href="#colaboraciones">Colaboraciones</a>
          <a href="#objetos">Objetos</a>
        </nav>
        <a className="header-cta" href="#grupos">
          Visitas educativas <ArrowIcon diagonal />
        </a>
        <a className="mobile-menu" href="#salas" aria-label="Ir a las salas">
          Explorar <span aria-hidden="true">↓</span>
        </a>
      </header>
      <MotionLayer />
      <GalleryMotion />
      <VisitPanel />
      <MuseumMap rooms={mapRooms} />

      <div id="contenido">
        <ZipperHero>
          <Showroom />
        </ZipperHero>

        <section aria-label="Manifiesto" className="manifesto" data-reveal>
          <p className="eyebrow">MÁS QUE LO QUE LLEVAMOS</p>
          <p className="manifesto-line">
            Un morral guarda <span>mucho más que objetos.</span>
            <br className="desktop-break" /> Guarda caminos, sueños y recuerdos.
          </p>
          <p className="manifesto-note">
            Un museo en desarrollo que conecta diseño colombiano, deporte y
            memoria cotidiana con Bogotá como punto de partida.
          </p>
        </section>

        <Conveyor items={conveyorStops} />

        <section aria-labelledby="rooms-title" className="rooms" id="salas">
          <div className="rooms-intro section-pad" data-reveal>
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> ELIGE POR DÓNDE EMPEZAR</p>
              <h2 id="rooms-title">Cuatro salas.<br /><em>Un mundo por descubrir.</em></h2>
            </div>
            <p>
              Fotografías e ideas para imaginar la visita. Las fichas distinguen
              el material aportado, las fuentes públicas y lo que falta
              confirmar antes de anunciarlo como parte de la colección.
            </p>
          </div>
          <nav aria-label="Plano de las salas" className="museum-plan section-pad">
            {exhibits.map((room) => (
              <a className={`plan-room plan-room--${room.id}`} href={`#${room.id}`} key={room.id}>
                <span className="plan-room-number">{room.number}</span>
                <span className="plan-room-copy">
                  <small>{room.eyebrow}</small>
                  <strong>{room.title}</strong>
                </span>
                <span className="plan-room-meta">
                  {room.cards.length} piezas <ArrowIcon />
                </span>
              </a>
            ))}
          </nav>
          {exhibits.map((room) => (
            <section
              aria-labelledby={`${room.id}-title`}
              className={`archive-room archive-room--${room.id}`}
              id={room.id}
              key={room.id}
            >
              <div className="room-heading" data-reveal>
                <span aria-hidden="true" className="room-number">{room.number}</span>
                <div className="room-heading-copy">
                  <p className="eyebrow">
                    <span className="room-plaque">SALA {room.number} / 0{exhibits.length}</span>
                    {room.eyebrow}
                  </p>
                  <h2 id={`${room.id}-title`}>{room.title}</h2>
                  <p className="room-description">{room.description}</p>
                </div>
              </div>
              <RoomCarousel room={room} />
              {room.id === "historia" && (
                <div aria-label="Cronología en investigación" className="milestone-strip">
                  {historyMilestones.map((milestone) => (
                    <article className="milestone" data-reveal key={milestone.year}>
                      <span>{milestone.year}</span>
                      <div>
                        <h3>{milestone.title}</h3>
                        <p>{milestone.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {room.id === "olimpicos" && (
                <div className="athlete-record" data-reveal>
                  <div className="athlete-record-title">
                    <span className="eyebrow">UNA HISTORIA DE COLOMBIA</span>
                    <h3>Mariana Pajón</h3>
                    <p>
                      El COC registra sus resultados olímpicos. La historia de
                      sus medallas es independiente de cualquier patrocinio o
                      procedencia de objetos.
                    </p>
                  </div>
                  <div className="medal-stat">
                    <strong>2</strong>
                    <span>OROS</span>
                  </div>
                  <div className="medal-stat">
                    <strong>1</strong>
                    <span>PLATA</span>
                  </div>
                  <div className="medal-stat">
                    <strong>4</strong>
                    <span>JUEGOS OLÍMPICOS</span>
                  </div>
                  <a
                    className="athlete-source"
                    href="https://olimpicocol.co/web/el-legado-de-mariana-pajon/"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Leer su trayectoria en el Comité Olímpico Colombiano
                    <ArrowIcon diagonal />
                  </a>
                </div>
              )}
              {room.id === "colaboraciones" && (
                <p className="room-editorial-note">
                  <strong>La colaboración correcta merece su crédito.</strong>{" "}
                  Cuando tengamos una fuente oficial y permiso de imagen,
                  añadiremos artista, edición, historia y vínculo de compra.
                </p>
              )}
            </section>
          ))}
        </section>

        <section aria-labelledby="location-title" className="visit" id="visitanos">
          <div className="visit-photo">
            <Image
              alt="Vista de Bogotá desde la Estación Espacial Internacional"
              className="visit-image"
              src="https://upload.wikimedia.org/wikipedia/commons/c/ce/Bogota%2C_Colombia.jpg"
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
            />
            <span className="visit-photo-label">BOGOTÁ · PUNTO DE ENCUENTRO</span>
            <a
              aria-label="Crédito de la fotografía de Bogotá en Wikimedia Commons"
              className="photo-credit"
              href="https://commons.wikimedia.org/wiki/File:Bogota,_Colombia.jpg"
              rel="noreferrer"
              target="_blank"
            >
              Ver crédito de fotografía
            </a>
          </div>
          <div className="visit-details" data-reveal>
            <p className="eyebrow">EL PRÓXIMO CAPÍTULO TE ESPERA</p>
            <h2 id="location-title">Nos vemos<br /><em>en Zona T.</em></h2>
            <p className="visit-description">
              La sede confirmada para el proyecto es el TOTTO Flagship Store de
              Zona T, en Bogotá.
            </p>
            <div className="address-block">
              <span className="eyebrow">TOTTO FLAGSHIP STORE · ZONA T</span>
              <p>Cl. 83 #12-49 · Bogotá</p>
              <a
                aria-label="Abrir indicaciones en Google Maps (se abre en una pestaña nueva)"
                className="map-link"
                href={mapsUrl}
                rel="noreferrer"
                target="_blank"
              >
                Abrir indicaciones en Google Maps <ArrowIcon diagonal />
              </a>
            </div>
            <p className="visit-note">
              Horarios, fecha de apertura y disponibilidad de la exposición
              están pendientes de confirmación.
            </p>
          </div>
        </section>

        <section aria-labelledby="groups-title" className="groups section-pad" id="grupos">
          <div className="groups-copy" data-reveal>
            <p className="eyebrow"><span className="eyebrow-dot" /> PARA COLEGIOS Y UNIVERSIDADES</p>
            <h2 id="groups-title">Una salida<br /><em>con historia.</em></h2>
            <p>
              ¿Quieres visitar el museo con tu colegio o universidad? Déjanos
              los datos del grupo para solicitar información sobre una futura
              visita educativa.
            </p>
            <div className="group-note">
              <span aria-hidden="true">✳</span>
              <p>
                Esta versión no confirma reservas ni cupos. La exposición y sus
                fechas están en preparación.
              </p>
            </div>
          </div>
          <ReservationForm
            privacyNoticePublished={privacyNoticePublished}
            reservationEmail={reservationEmail}
          />
        </section>
      </div>

      <footer className="site-footer">
        <a aria-label="TOTTO Museo, volver al inicio" className="wordmark wordmark--footer" href="#inicio">
          TOTTO<span>®</span><small>MUSEO EN MOVIMIENTO</small>
        </a>
        <p>Cuatro salas para descubrir lo que llevamos y lo que nos mueve.</p>
        <a className="footer-top" href="#inicio">VOLVER ARRIBA ↑</a>
        <span className="footer-credit">BOGOTÁ · COLOMBIA</span>
        <p className="footer-disclaimer">
          Prototipo editorial. Las imágenes aportadas son referencias; las
          visualizaciones de montaje no son fotografías de una exposición real.
        </p>
        <p className="footer-disclaimer" id="privacidad">
          Aviso de privacidad: publicar el texto oficial y definir su canal de contacto antes de activar el formulario.
        </p>
        <p className="footer-sources">
          Fuentes y referencias:{" "}
          <a href="https://co.totto.com/olimpicos" rel="noreferrer" target="_blank">Colección Olímpicos TOTTO</a>
          {" · "}
          <a href="https://co.totto.com/juegos-paralimpicos" rel="noreferrer" target="_blank">Colección Paralímpica TOTTO</a>
          {" · "}
          <a href="https://olimpicocol.co/web/el-legado-de-mariana-pajon/" rel="noreferrer" target="_blank">Trayectoria de Mariana Pajón · COC</a>
          {" · "}
          <a href="https://es.wikipedia.org/wiki/Totto" rel="noreferrer" target="_blank">Artículo de TOTTO en Wikipedia</a>
          {" · "}
          <a href="https://www.google.com/maps/place/TOTTO+Flagship+Store,+Zona+T/data=!4m7!3m6!1s0x8e3f9af54839688d:0x9f9daba59cd3704c!8m2!3d4.6673076!4d-74.05412!16s%2Fg%2F11bxfxb93v" rel="noreferrer" target="_blank">Ubicación en Google Maps</a>
        </p>
      </footer>
    </main>
  );
}
