import Image from "next/image";
import {
  allies,
  contactEmail,
  exhibitions,
  faqs,
  museumIntro,
  visitInfo,
  type Exhibition,
} from "@/compartido/content";
import { DepartureBoard } from "./experience/departure-board";
import { ExhibitionNav } from "./experience/exhibition-nav";
import { FitBox } from "./experience/fit-box";
import { GalleryMotion } from "./experience/gallery-motion";
import { LogoCarousel } from "./experience/logo-carousel";
import { logoSize } from "./experience/logo-size";
import { MobileMenu } from "./experience/mobile-menu";
import { MotionLayer } from "./experience/motion-layer";
// Mostrador 3D archivado en archivo/mostrador/ (ver su README para reactivarlo).
// import { Showroom } from "./experience/showroom";
import { VisitPanel } from "./experience/visit-panel";
import { VitrineGallery } from "./experience/vitrine-gallery";
import { ZipperHero } from "./experience/zipper-hero";
import { ArrowIcon, CalendarIcon, CompassIcon, PinIcon, TicketIcon } from "./icons";
import { ReservationForm } from "./reservation-form";

const mapsUrl =
  "https://www.google.com/maps/dir/?api=1&destination=TOTTO+Flagship+Store%2C+Zona+T%2C+Bogot%C3%A1&destination_place_id=ChIJjWg5SPWaP44RTHDTnKWrnZ8";
const reservationEmail = "";
const privacyNoticePublished = false;
const menuLinks = [
  { href: "#inicio", label: "Inicio" },
  { href: "#museo", label: "Museo" },
  { href: "https://tottofactory.com/concurso-totto/", label: "Concurso" },
  { href: "https://tottofactory.com/historias/", label: "Historias" },
];
const total = String(exhibitions.length).padStart(2, "0");

function ExhibitionSection({ expo, index }: { expo: Exhibition; index: number }) {
  const number = String(index + 1).padStart(2, "0");
  const copy = (
    <div className="expo-copy" data-reveal>
      <h2 id={`${expo.id}-title`}>{expo.title}</h2>
      <p className="expo-dates">{expo.dates}</p>
      {expo.paragraphs.map((paragraph) => (
        <p className="expo-text" key={paragraph.slice(0, 24)}>
          {paragraph}
        </p>
      ))}
      {expo.note && (
        <p className="expo-note">
          <TicketIcon />
          {expo.note}
        </p>
      )}
    </div>
  );

  const visual = (
    <figure className="expo-visual" data-reveal>
      <div className="expo-frame">
        <Image
          alt={expo.imageAlt}
          className="expo-image"
          height={expo.imageHeight}
          sizes="(max-width: 1000px) 92vw, 50vw"
          src={expo.image}
          width={expo.imageWidth}
        />
      </div>
    </figure>
  );

  return (
    <section
      aria-labelledby={`${expo.id}-title`}
      className={`expo expo--${expo.id} expo--${expo.layout}`}
      id={expo.id}
    >
      <div className="expo-head">
        <p className="expo-plaque">
          <span>Exposición {number} de {total}</span>
          {expo.start ? "Temporal" : "Permanente"}
        </p>
        <span aria-hidden="true" className="expo-number">{number}</span>
      </div>
      {expo.layout === "panel" ? (
        <div className="expo-panel">
          {visual}
          {copy}
          <span aria-hidden="true" className="expo-kerb" />
        </div>
      ) : (
        <div className="expo-split">
          {visual}
          {copy}
        </div>
      )}
      {expo.vitrines && <VitrineGallery items={expo.vitrines} room={expo.title} />}
      {expo.logos && <LogoCarousel label="Licencias en la exposición" logos={expo.logos} />}
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <header className="site-header">
        <a aria-label="Totto Factory, Museo TOTTO, inicio" className="brand" href="#inicio">
          <Image
            alt="Totto Factory"
            className="brand-logo"
            height={84}
            loading="eager"
            src="/images/museo/totto-factory-logo.png"
            width={179}
          />
        </a>
        <nav aria-label="Principal" className="desktop-nav">
          {menuLinks.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <a className="header-cta" href="#visita">
          Planea tu visita <ArrowIcon diagonal />
        </a>
        <MobileMenu links={[...menuLinks, { href: "#visita", label: "Planea tu visita" }]} />
      </header>
      <MotionLayer />
      <GalleryMotion />
      <VisitPanel />

      <div id="contenido">
        {/* Al bajar la cremallera aparecen juntos «Museo TOTTO», el calendario y la barra de
            exposiciones. La barra es hermana de la escena para poder quedar fija en ambas. */}
        <div className="expo-wrap">
          <ZipperHero>
            <FitBox className="intro-reveal">
              <section aria-labelledby="museo-title" className="museum-intro">
                <div className="museum-intro-copy">
                  <p className="eyebrow">
                    <span className="eyebrow-dot" /> TOTTO FACTORY · FLAGSHIP STORE ZONA T
                  </p>
                  <h2 id="museo-title">
                    MUSEO <strong>TOTTO</strong>
                  </h2>
                  <p className="museum-intro-text">{museumIntro}</p>
                </div>
                <DepartureBoard
                  rows={exhibitions
                    .filter((expo) => expo.id !== "tienda")
                    .map((expo) => ({
                      id: expo.id,
                      title: expo.title,
                      when: expo.start ? expo.dates.replace("Fechas de exhibición: ", "") : "Todo el año",
                      start: expo.start,
                      end: expo.end,
                    }))}
                />
              </section>
            </FitBox>
          </ZipperHero>

          <ExhibitionNav items={exhibitions.map((expo) => ({ id: expo.id, label: expo.navLabel }))} />
          <div className="expo-list">
            {exhibitions.map((expo, index) => (
              <ExhibitionSection expo={expo} index={index} key={expo.id} />
            ))}
          </div>
        </div>

        {/* Mostrador 3D (archivado, no se muestra). Código, estilos y modelos: archivo/mostrador/
        <section aria-label="Mostrador de maletas" className="showroom-section" id="mostrador">
          <Showroom />
        </section>
        */}

        {/* Anuncio, no menú: una sola frase, sin viñetas ni textos que parezcan enlaces. */}
        <p className="info-strip">
          <strong>Entrada libre</strong> en la Flagship Store TOTTO, tercer piso. {visitInfo.address}, Zona T, Bogotá.
        </p>

        <section aria-labelledby="visita-title" className="plan" id="visita">
          <div className="plan-info" data-reveal>
            <p className="plan-kicker">MUSEO TOTTO</p>
            <h2 id="visita-title">Planea tu visita</h2>
            <ul className="plan-list">
              <li>
                <PinIcon />
                <div>
                  <strong>{visitInfo.place.title}</strong>
                  <span>{visitInfo.place.detail}</span>
                </div>
              </li>
              <li>
                <CalendarIcon />
                <div className="plan-hours">
                  {visitInfo.hours.map((h) => (
                    <p key={h.days}>
                      <strong>{h.days}</strong>
                      <span>{h.time}</span>
                    </p>
                  ))}
                </div>
              </li>
              <li>
                <TicketIcon />
                <div>
                  <strong>{visitInfo.entry}</strong>
                </div>
              </li>
              <li>
                <CompassIcon />
                <div>
                  <strong>{visitInfo.guided.title}</strong>
                  <span>{visitInfo.guided.text}</span>
                  <span className="plan-schedule">{visitInfo.guided.schedule}</span>
                  <a className="plan-cta" href="#grupos">
                    Solicita tu visita <ArrowIcon />
                  </a>
                </div>
              </li>
            </ul>
          </div>
          <div className="plan-visuals">
            <figure className="plan-store" data-reveal>
              <Image
                alt="Fachada de la Flagship Store TOTTO en la Zona T de Bogotá"
                fill
                sizes="(max-width: 900px) 92vw, 36vw"
                src="/images/museo/flagship-zona-t.jpg"
              />
            </figure>
            <a
              aria-label="Abrir indicaciones al Museo TOTTO en Google Maps (se abre en una pestaña nueva)"
              className="plan-map"
              data-reveal
              href={mapsUrl}
              rel="noreferrer"
              target="_blank"
            >
              <Image
                alt="Mapa de la Zona T con la ubicación del Museo TOTTO"
                fill
                sizes="(max-width: 900px) 70vw, 24vw"
                src="/images/museo/mapa-zona-t.jpg"
              />
              <span className="plan-map-label">
                <strong>MUSEO TOTTO</strong>
                {visitInfo.address}
              </span>
              <span className="plan-map-cta">
                Cómo llegar <ArrowIcon diagonal />
              </span>
            </a>
          </div>
        </section>

        <section aria-labelledby="groups-title" className="groups section-pad" id="grupos">
          <div className="groups-copy" data-reveal>
            <p className="eyebrow">
              <span className="eyebrow-dot" /> EMPRESAS · COLEGIOS · UNIVERSIDADES
            </p>
            <h2 id="groups-title">
              Solicita tu
              <br />
              <em>visita guiada.</em>
            </h2>
            <p>{visitInfo.guided.text}</p>
            <div className="group-note">
              <span aria-hidden="true">✳</span>
              <p>{visitInfo.guided.schedule}. Te confirmaremos la disponibilidad por correo.</p>
            </div>
          </div>
          <ReservationForm
            contactEmail={contactEmail}
            privacyNoticePublished={privacyNoticePublished}
            reservationEmail={reservationEmail}
          />
        </section>

        <section aria-labelledby="aliados-title" className="allies" id="aliados">
          <h2 id="aliados-title">Aliados</h2>
          <ul className="allies-grid">
            {allies.map((ally) => (
              <li data-reveal key={ally.name}>
                <Image alt={ally.name} src={ally.src} {...logoSize(ally.width, ally.height, 7600, 170, 84)} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-title" className="faq section-pad" id="preguntas">
          <h2 id="faq-title">Preguntas frecuentes</h2>
          <div className="faq-list">
            {faqs.map((item) => (
              <details key={item.q} name="faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <footer className="site-footer">
        <div className="footer-contact">
          <p className="footer-rights">© Todos los derechos reservados</p>
          <p className="footer-title">CONTÁCTANOS.</p>
        </div>
        <p className="footer-mail">
          Si tienes dudas escríbenos a
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </p>
        <div className="footer-brand">
          <p>Totto Factory 2026</p>
          <a className="footer-faq" href="#preguntas">
            Preguntas Frecuentes
          </a>
        </div>
      </footer>
    </main>
  );
}
