interface ArrowIconProps {
  diagonal?: boolean;
}

export function ArrowIcon({ diagonal = false }: ArrowIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? "arrow-icon arrow-icon--diagonal" : "arrow-icon"}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/* Íconos de la presentación (Office Icons), redibujados como SVG en línea. */

export function PinIcon() {
  return (
    <svg aria-hidden="true" className="info-icon" viewBox="0 0 96 96">
      <path
        d="M48 44c-5 0-9-4-9-9s4-9 9-9 9 4 9 9-4 9-9 9Zm0-30c-6.9 0-13.4 3.4-17.3 9.2-3.9 5.7-4.7 13-2.2 19.5L38 63.7l8.2 17.2c.3.7 1 1.1 1.8 1.1s1.5-.4 1.8-1.1L58 63.7l9.5-21c2.5-6.5 1.7-13.8-2.2-19.5C61.4 17.4 54.9 14 48 14Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.7"
      />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg aria-hidden="true" className="info-icon" fill="currentColor" viewBox="0 0 96 96">
      <path d="M29 26c1.7 0 3-1.3 3-3v-6c0-1.7-1.3-3-3-3s-3 1.3-3 3v6c0 1.7 1.3 3 3 3Z" />
      <path d="M20 44h56v32H20V44Zm-6 38h68V38H14v44Z" />
      <path d="M67 26c1.7 0 3-1.3 3-3v-6c0-1.7-1.3-3-3-3s-3 1.3-3 3v6c0 1.7 1.3 3 3 3Z" />
      <path d="M74 20v3c0 3.9-3.1 7-7 7s-7-3.1-7-7v-3H36v3c0 3.9-3.1 7-7 7s-7-3.1-7-7v-3h-8v14h68V20h-8Z" />
    </svg>
  );
}

export function TicketIcon() {
  return (
    <svg aria-hidden="true" className="info-icon" fill="currentColor" viewBox="0 0 96 96">
      <path d="M27 51h4v8h-4zM39 45h31v4H39zM51 53h19v4H51zM47 61h23v4H47z" />
      <path d="M15 55c0 2.8-2.2 5-5 5H7v18h82V59h-3c-2.5 0-4.5-2-4.5-4.5S83.5 50 86 50h3V32H7v18h3c2.8 0 5 2.2 5 5Zm5.6 3c1.7-5.8-1.7-11.9-7.6-13.6V38h14v8h4v-8h52v6.4c-3.4 1-6.1 3.7-7.1 7.1-1.7 5.6 1.5 11.4 7.1 13.1V72H31v-8h-4v8H13v-6.4c3.7-1.1 6.5-3.9 7.6-7.6Z" />
      <path d="M38.3 28H69L17.7 17.8 15.7 28h6.1l.7-3.1Z" />
    </svg>
  );
}

export function CompassIcon() {
  return (
    <svg aria-hidden="true" className="info-icon" fill="currentColor" viewBox="0 0 96 96">
      <path d="M48 10C27 10 10 27 10 48s17 38 38 38 38-17 38-38-17-38-38-38Zm0 6c17.6 0 32 14.4 32 32S65.6 80 48 80 16 65.6 16 48s14.4-32 32-32" />
      <path d="m32.4 63.6 22-9 9-22-22 9.2-9 21.8ZM48 46c1.2 0 2 .8 2 2s-.8 2-2 2-2-.8-2-2 .8-2 2-2" />
    </svg>
  );
}
