// An envelope outline with its flap closed. Decorative; each caller styles the drawing.
export default function Envelope() {
  return (
    <svg viewBox="0 0 150 100" aria-hidden="true">
      {/* Two paths: as one, the flap runs against the outline and cuts a hole in its fill. */}
      <path d="M0 0H150V100H0Z" />
      <path d="M0 0L75 56L150 0" />
    </svg>
  );
}
