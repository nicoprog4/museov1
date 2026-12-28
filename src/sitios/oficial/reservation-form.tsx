"use client";

import type { FormEvent } from "react";

interface ReservationFormProps {
  contactEmail: string;
  privacyNoticePublished: boolean;
  reservationEmail: string;
}

function getBogotaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Bogota",
    year: "numeric",
  }).format(new Date());
}

export function ReservationForm({
  contactEmail,
  privacyNoticePublished,
  reservationEmail,
}: ReservationFormProps) {
  const reservationsEnabled =
    reservationEmail.trim().length > 0 && privacyNoticePublished;

  function submitReservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reservationsEnabled) return;

    const formData = new FormData(event.currentTarget);
    const details = [
      `Institución: ${formData.get("institution")}`,
      `Contacto: ${formData.get("contact")}`,
      `Correo: ${formData.get("email")}`,
      `Número de estudiantes: ${formData.get("students")}`,
      `Fecha tentativa: ${formData.get("date") || "Por definir"}`,
      `Notas: ${formData.get("notes") || "Ninguna"}`,
    ].join("\n");

    window.location.href = `mailto:${reservationEmail}?subject=${encodeURIComponent(
      "Solicitud de visita educativa al Museo TOTTO",
    )}&body=${encodeURIComponent(details)}`;
  }

  return (
    <form className="reservation-form" onSubmit={submitReservation}>
      <div className="form-heading">
        <span className="eyebrow">SOLICITUD DE VISITA EDUCATIVA</span>
        <span className="form-index">01 — 06</span>
      </div>
      <fieldset
        aria-label="Datos para la solicitud de visita educativa"
        className="reservation-fields"
        disabled={!reservationsEnabled}
      >
        <label>
          Colegio o universidad
          <input
            autoComplete="organization"
            name="institution"
            placeholder="Nombre de la institución"
            required
          />
        </label>
        <div className="form-row">
          <label>
            Persona de contacto
            <input autoComplete="name" name="contact" placeholder="Nombre completo" required />
          </label>
          <label>
            Correo electrónico
            <input
              autoComplete="email"
              name="email"
              placeholder="nombre@institucion.edu.co"
              required
              type="email"
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Estudiantes aproximados
            <input min="1" name="students" placeholder="Ej. 25" required type="number" />
          </label>
          <label>
            Fecha tentativa
            <input min={getBogotaDate()} name="date" type="date" />
          </label>
        </div>
        <label>
          ¿Algo más que debamos saber?
          <textarea
            name="notes"
            placeholder="Cuéntanos sobre tu grupo. No incluyas datos personales de estudiantes."
            rows={3}
          />
        </label>
        <label className="consent-label">
          <input name="consent" required type="checkbox" />
          <span>
            Autorizo que mis datos de contacto se utilicen únicamente para responder esta solicitud.
            Consulta el <a href="#privacidad">aviso de privacidad</a>.
          </span>
        </label>
      </fieldset>
      <button className="submit-button" disabled={!reservationsEnabled} type="submit">
        {reservationsEnabled ? "Enviar solicitud por correo" : "Reservas en preparación"}
      </button>
      <p aria-live="polite" className="form-message">
        {reservationsEnabled ? (
          "Al enviar, se abrirá tu aplicación de correo con los datos de la solicitud."
        ) : (
          <>
            Este formulario aún no está habilitado. Si tienes preguntas sobre las visitas guiadas, escríbenos a{" "}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
          </>
        )}
      </p>
    </form>
  );
}
